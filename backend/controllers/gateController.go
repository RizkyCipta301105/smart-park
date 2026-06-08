package controllers

import (
	"fmt"
	"time"

	"github.com/gofiber/fiber/v2"
	
	"smartpark-backend/database"
	"smartpark-backend/models"
)

// EntryRequest for JSON parsing
type EntryRequest struct {
	RfidUID string `json:"rfid_uid"`
	SlotID  uint   `json:"slot_id"`
}

func GateEntry(c *fiber.Ctx) error {
	var req EntryRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid request body"})
	}

	if req.RfidUID == "" || req.SlotID == 0 {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Missing parameters"})
	}

	tx := database.DB.Begin()
	defer func() {
		if r := recover(); r != nil {
			tx.Rollback()
		}
	}()

	// 1. Cek apakah kendaraan sudah parkir
	var activeLog models.ParkingLog
	if err := tx.Where("rfid_uid = ? AND time_out IS NULL", req.RfidUID).First(&activeLog).Error; err == nil {
		tx.Rollback()
		return c.Status(409).JSON(fiber.Map{"success": false, "message": "Vehicle already parked"})
	}

	// 2. Cek slot ketersediaan (FOR UPDATE lock)
	var slot models.ParkingSlot
	// Di postgres untuk lock FOR UPDATE bisa menggunakan gorm.Expr
	if err := tx.Clauses( /* clause.Locking{Strength: "UPDATE"} */ ).First(&slot, req.SlotID).Error; err != nil {
		tx.Rollback()
		return c.Status(404).JSON(fiber.Map{"success": false, "message": "Slot not found"})
	}
	if slot.Status {
		tx.Rollback()
		return c.Status(409).JSON(fiber.Map{"success": false, "message": "Slot is occupied"})
	}

	// 3. Cek Resident (Member/Visitor)
	var resident models.LocalResident
	isResident := true
	if err := tx.Where("rfid_uid = ?", req.RfidUID).First(&resident).Error; err != nil {
		isResident = false
	}

	residentType := "visitor"
	var residentID *uint
	cost := 5000.0
	paymentStatus := "pending"

	if isResident {
		residentType = "local"
		residentID = &resident.ID
		cost = 0
		paymentStatus = "paid"
	}

	// Insert Log
	newLog := models.ParkingLog{
		SlotID:        req.SlotID,
		ResidentID:    residentID,
		RfidUID:       &req.RfidUID,
		ResidentType:  residentType,
		Cost:          cost,
		PaymentStatus: paymentStatus,
	}

	if err := tx.Create(&newLog).Error; err != nil {
		tx.Rollback()
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to create log"})
	}

	// Update slot status
	if err := tx.Model(&slot).Update("status", true).Error; err != nil {
		tx.Rollback()
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to update slot"})
	}

	// Generate payment for visitor
	barcodeToken := ""
	if residentType == "visitor" {
		barcodeToken = fmt.Sprintf("BARK%d", time.Now().UnixNano())
		newPayment := models.Payment{
			ParkingLogID: newLog.ID,
			Amount:       cost,
			BarcodeToken: barcodeToken,
			Status:       "pending",
		}
		if err := tx.Create(&newPayment).Error; err != nil {
			tx.Rollback()
			return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to create payment"})
		}
	}

	tx.Commit()

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Entry successful",
		"data": fiber.Map{
			"parking_log_id": newLog.ID,
			"slot_id":        slot.ID,
			"resident_type":  residentType,
			"barcode_token":  barcodeToken,
		},
	})
}

// ExitRequest for JSON parsing
type ExitRequest struct {
	RfidUID      string `json:"rfid_uid"`
	BarcodeToken string `json:"barcode_token"`
	SlotID       uint   `json:"slot_id"`
}

func GateExit(c *fiber.Ctx) error {
	var req ExitRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid request body"})
	}

	if req.RfidUID == "" && req.BarcodeToken == "" {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Missing identifier (RFID or Barcode)"})
	}

	tx := database.DB.Begin()
	defer func() {
		if r := recover(); r != nil {
			tx.Rollback()
		}
	}()

	var parkingLog models.ParkingLog
	var err error

	// Strategy: Find active log
	if req.RfidUID != "" {
		err = tx.Where("rfid_uid = ? AND time_out IS NULL", req.RfidUID).Order("time_in desc").First(&parkingLog).Error
	} else if req.BarcodeToken != "" {
		var payment models.Payment
		if err := tx.Where("barcode_token = ?", req.BarcodeToken).First(&payment).Error; err == nil {
			err = tx.Where("id = ? AND time_out IS NULL", payment.ParkingLogID).First(&parkingLog).Error
		}
	} else if req.SlotID > 0 {
		err = tx.Where("slot_id = ? AND time_out IS NULL", req.SlotID).Order("time_in desc").First(&parkingLog).Error
	}

	if err != nil || parkingLog.ID == 0 {
		tx.Rollback()
		return c.Status(404).JSON(fiber.Map{"success": false, "message": "Active parking log not found"})
	}

	// Verify Payment for Visitor
	if parkingLog.ResidentType == "visitor" && parkingLog.PaymentStatus != "paid" {
		var payment models.Payment
		if err := tx.Where("parking_log_id = ?", parkingLog.ID).Order("created_at desc").First(&payment).Error; err != nil {
			tx.Rollback()
			return c.Status(400).JSON(fiber.Map{"success": false, "message": "Payment data not found", "action": "WAIT_VERIFICATION"})
		}
		if payment.Status != "completed" {
			tx.Rollback()
			return c.Status(402).JSON(fiber.Map{"success": false, "message": "Payment not verified! Please pay at cashier.", "action": "WAIT_VERIFICATION"})
		}
		// Update to paid
		parkingLog.PaymentStatus = "paid"
	}

	// Process Exit
	now := time.Now()
	parkingLog.TimeOut = &now
	parkingLog.PaymentStatus = "paid"
	
	if err := tx.Save(&parkingLog).Error; err != nil {
		tx.Rollback()
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to update log"})
	}

	// Update slot status to available
	if err := tx.Model(&models.ParkingSlot{}).Where("id = ?", parkingLog.SlotID).Update("status", false).Error; err != nil {
		tx.Rollback()
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to free slot"})
	}

	tx.Commit()

	duration := now.Sub(parkingLog.TimeIn)

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Exit successful",
		"data": fiber.Map{
			"parking_log_id": parkingLog.ID,
			"slot_id":        parkingLog.SlotID,
			"duration_mins":  int(duration.Minutes()),
			"action":         "OPEN_GATE",
		},
	})
}

func GetAllSlots(c *fiber.Ctx) error {
	var slots []models.ParkingSlot
	database.DB.Order("id asc").Find(&slots)
	return c.JSON(fiber.Map{"success": true, "data": slots})
}
