package controllers

import (
	"time"

	"github.com/gofiber/fiber/v2"
	"smartpark-backend/database"
	"smartpark-backend/models"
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
