package controllers

import (
	"encoding/json"
	"time"

	"github.com/gofiber/fiber/v2"
	"smartpark-backend/database"
	"smartpark-backend/models"
	"smartpark-backend/utils"
)

type DashboardResponse struct {
	TotalCapacity int64       `json:"total_capacity"`
	Occupied      int64       `json:"occupied"`
	Available     int64       `json:"available"`
	TodayRevenue  float64     `json:"today_revenue"`
	RecentLogs    []LogDetail `json:"recent_logs"`
}

type LogDetail struct {
	ID           uint      `json:"id"`
	Type         string    `json:"type"` // ENTRY / EXIT
	Identifier   string    `json:"identifier"` // Plate or RFID
	ResidentType string    `json:"resident_type"`
	Time         time.Time `json:"time"`
}

func GetDashboardStats(c *fiber.Ctx) error {
	var res DashboardResponse

	database.DB.Model(&models.ParkingSlot{}).Count(&res.TotalCapacity)
	database.DB.Model(&models.ParkingSlot{}).Where("status = ?", true).Count(&res.Occupied)
	res.Available = res.TotalCapacity - res.Occupied

	// Calculate Today's Revenue
	now := time.Now()
	startOfDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	
	database.DB.Model(&models.Payment{}).
		Where("status = ? AND updated_at >= ?", "completed", startOfDay).
		Select("COALESCE(SUM(amount), 0)").
		Scan(&res.TodayRevenue)

	// Get recent events (We will combine recent entries and recent exits)
	// For simplicity, we just fetch the last 4 updated logs
	var rawLogs []models.ParkingLog
	database.DB.Order("updated_at desc").Limit(4).Find(&rawLogs)

	for _, l := range rawLogs {
		logType := "ENTRY"
		if l.TimeOut != nil && l.UpdatedAt.Sub(*l.TimeOut) < time.Minute {
			logType = "EXIT"
		} else if l.TimeOut != nil {
			logType = "EXIT"
		}
		
		identifier := "Visitor"
		if l.RfidUID != nil {
			identifier = "RFID: " + *l.RfidUID
			
			// Try to get plate if local
			if l.ResidentType == "local" {
				var resi models.LocalResident
				if err := database.DB.Where("rfid_uid = ?", *l.RfidUID).First(&resi).Error; err == nil {
					if resi.VehiclePlate != "" {
						identifier = resi.VehiclePlate
					}
				}
			}
		}

		res.RecentLogs = append(res.RecentLogs, LogDetail{
			ID:           l.ID,
			Type:         logType,
			Identifier:   identifier,
			ResidentType: l.ResidentType,
			Time:         l.UpdatedAt,
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data":    res,
	})
}

func GetAllLogs(c *fiber.Ctx) error {
	var rawLogs []models.ParkingLog
	database.DB.Order("updated_at desc").Limit(50).Find(&rawLogs)

	var res []LogDetail
	for _, l := range rawLogs {
		logType := "ENTRY"
		if l.TimeOut != nil {
			logType = "EXIT"
		}
		
		identifier := "Visitor"
		if l.RfidUID != nil {
			identifier = "RFID: " + *l.RfidUID
			if l.ResidentType == "local" {
				var resi models.LocalResident
				if err := database.DB.Where("rfid_uid = ?", *l.RfidUID).First(&resi).Error; err == nil && resi.VehiclePlate != "" {
					identifier = resi.VehiclePlate
				}
			}
		}

		res = append(res, LogDetail{
			ID:           l.ID,
			Type:         logType,
			Identifier:   identifier,
			ResidentType: l.ResidentType,
			Time:         l.UpdatedAt,
		})
	}
	return c.JSON(fiber.Map{"success": true, "data": res})
}

func GetActiveVisitors(c *fiber.Ctx) error {
	type ActiveVisitor struct {
		BarcodeToken string    `json:"barcode_token"`
		TimeIn       time.Time `json:"time_in"`
		Cost         float64   `json:"cost"`
	}

	var visitors []ActiveVisitor
	database.DB.Table("payments").
		Select("payments.barcode_token, parking_logs.time_in, payments.amount as cost").
		Joins("JOIN parking_logs ON parking_logs.id = payments.parking_log_id").
		Where("payments.status = 'pending' AND parking_logs.time_out IS NULL").
		Scan(&visitors)

	return c.JSON(fiber.Map{"success": true, "data": visitors})
}

// UpdateSlot for hardware IR sensors to report physical status
func UpdateSlot(c *fiber.Ctx) error {
	// 1. Terima raw JSON
	var rawBody map[string]interface{}
	if err := c.BodyParser(&rawBody); err != nil {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid JSON"})
	}

	var reqData struct {
		SlotID uint `json:"slot_id"`
		Status bool `json:"status"`
	}

	// 2. Dekripsi jika dienkripsi (Hardware ESP32)
	if encPayload, ok := rawBody["encrypted_payload"].(string); ok {
		decryptedJSON, err := utils.DecryptAES(encPayload)
		if err != nil {
			return c.Status(400).JSON(fiber.Map{"success": false, "message": "Decryption failed"})
		}
		if err := json.Unmarshal(decryptedJSON, &reqData); err != nil {
			return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid Decrypted JSON"})
		}
	} else {
		// 3. Fallback: jika dikirim via POSTMAN / Curl murni tanpa enkripsi
		if err := c.BodyParser(&reqData); err != nil {
			return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid JSON format"})
		}
	}

	// fmt.Printf("Decrypted Request: SlotID=%d, Status=%v\n", reqData.SlotID, reqData.Status)

	if err := database.DB.Model(&models.ParkingSlot{}).Where("id = ?", reqData.SlotID).Update("status", reqData.Status).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to update slot"})
	}

	return c.JSON(fiber.Map{"success": true, "message": "Slot updated"})
}
