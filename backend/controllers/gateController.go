package controllers

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm/clause"
	
	"smartpark-backend/database"
	"smartpark-backend/models"
	"smartpark-backend/utils"
)

// EntryRequest for JSON parsing
type EntryRequest struct {
	RfidUID string `json:"rfid_uid"`
	SlotID  uint   `json:"slot_id"`
}

func GateEntry(c *fiber.Ctx) error {
	// We accept either raw JSON or encrypted payload
	var rawBody map[string]interface{}
	if err := c.BodyParser(&rawBody); err != nil {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid JSON"})
	}

	var reqData map[string]interface{}

	// Check if it's encrypted
	if encPayload, ok := rawBody["encrypted_payload"].(string); ok {
		decryptedJSON, err := utils.DecryptAES(encPayload)
		if err != nil {
			return c.Status(400).JSON(fiber.Map{"success": false, "message": "Decryption failed"})
		}
		
		// Parse the decrypted JSON
		if err := json.Unmarshal(decryptedJSON, &reqData); err != nil {
			return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid Decrypted JSON"})
		}
	} else {
		reqData = rawBody // Use raw body (for API Tester / Postman)
	}

	// Extract standard variables
	rfidUID, _ := reqData["rfid_uid"].(string)
	slotIDFloat, _ := reqData["slot_id"].(float64)
	slotID := uint(slotIDFloat)

	if rfidUID == "" {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "RFID UID is required"})
	}

	tx := database.DB.Begin()
	defer func() {
		if r := recover(); r != nil {
			tx.Rollback()
		}
	}()

	// 1. Cek apakah kendaraan ini sudah di dalam
	var existingLog models.ParkingLog
	if err := tx.Where("rfid_uid = ? AND time_out IS NULL", rfidUID).First(&existingLog).Error; err == nil {
		tx.Rollback()
		return c.Status(409).JSON(fiber.Map{"success": false, "message": "Vehicle is already parked inside"})
	}

	// 2. Auto-Assign Slot Parkir
	var slot models.ParkingSlot
	
	// Coba cari slot yang di-request ESP32
	err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Where("id = ?", slotID).First(&slot).Error
	
	// Kalau slotnya ternyata tidak ketemu atau SUDAH PENUH
	if err != nil || slot.Status == true {
		// Cari SEMBARANG slot yang masih kosong dengan struct BARU agar ID yang lama (1) tidak nyangkut
		var fallbackSlot models.ParkingSlot
		errFallback := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Where("status = ?", false).Order("id asc").First(&fallbackSlot).Error
		if errFallback != nil {
			tx.Rollback()
			return c.Status(409).JSON(fiber.Map{"success": false, "message": "Parkir Penuh, tidak ada slot tersedia"})
		}
		slot = fallbackSlot // Timpa dengan slot yang baru ditemukan
	}

	// 3. Identifikasi jenis resident
	var resident models.LocalResident
	residentType := "visitor"
	if err := tx.Where("rfid_uid = ?", rfidUID).First(&resident).Error; err == nil {
		residentType = "local"
	}

	var residentID *uint
	cost := 5000.0
	paymentStatus := "pending"

	if residentType == "local" {
		residentID = &resident.ID
		cost = 0
		paymentStatus = "paid"
	}

	// Insert Log
	newLog := models.ParkingLog{
		SlotID:        slot.ID,
		ResidentID:    residentID,
		RfidUID:       &rfidUID,
		ResidentType:  residentType,
		Cost:          cost,
		PaymentStatus: paymentStatus,
		TimeIn:        time.Now(),
	}

	if err := tx.Create(&newLog).Error; err != nil {
		tx.Rollback()
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to create log"})
	}

	// JANGAN UPDATE STATUS SLOT DI SINI!
	// Biarkan IR Sensor (UpdateSlot) yang mengupdate statusnya secara fisik!
	/*
	if err := tx.Model(&slot).Update("status", true).Error; err != nil {
		tx.Rollback()
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to update slot"})
	}
	*/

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

	// Default cost for visitor
	var finalCost float64 = 0
	if residentType == "visitor" {
		finalCost = 5000
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Entry successful",
		"data": fiber.Map{
			"parking_log_id": newLog.ID,
			"slot_id":        slot.ID,
			"resident_type":  residentType,
			"barcode_token":  barcodeToken,
			"resident_name":  resident.Name,
			"cost":           finalCost,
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
	var rawBody map[string]interface{}
	if err := c.BodyParser(&rawBody); err != nil {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid JSON"})
	}

	var reqData map[string]interface{}

	if encPayload, ok := rawBody["encrypted_payload"].(string); ok {
		decryptedJSON, err := utils.DecryptAES(encPayload)
		if err != nil {
			return c.Status(400).JSON(fiber.Map{"success": false, "message": "Decryption failed"})
		}
		if err := json.Unmarshal(decryptedJSON, &reqData); err != nil {
			return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid Decrypted JSON"})
		}
	} else {
		reqData = rawBody
	}

	rfidUID, _ := reqData["rfid_uid"].(string)
	barcodeToken, _ := reqData["barcode_token"].(string)
	slotIDFloat, _ := reqData["slot_id"].(float64)
	slotID := uint(slotIDFloat)

	if rfidUID == "" && barcodeToken == "" {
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
	if rfidUID != "" {
		err = tx.Where("rfid_uid = ? AND time_out IS NULL", rfidUID).Order("time_in desc").First(&parkingLog).Error
	} else if barcodeToken != "" {
		var payment models.Payment
		if err := tx.Where("barcode_token = ?", barcodeToken).First(&payment).Error; err == nil {
			err = tx.Where("id = ? AND time_out IS NULL", payment.ParkingLogID).First(&parkingLog).Error
		}
	} else if slotID > 0 {
		err = tx.Where("slot_id = ? AND time_out IS NULL", slotID).Order("time_in desc").First(&parkingLog).Error
	}

	if err != nil || parkingLog.ID == 0 {
		tx.Rollback()
		return c.Status(404).JSON(fiber.Map{"success": false, "message": "Belum Masuk!"})
	}

	// Verify Payment for Visitor
	if parkingLog.ResidentType == "visitor" {
		var payment models.Payment
		if err := tx.Where("parking_log_id = ?", parkingLog.ID).Order("created_at desc").First(&payment).Error; err != nil {
			tx.Rollback()
			return c.Status(400).JSON(fiber.Map{"success": false, "message": "Belum Bayar!"})
		}
		if payment.Status != "completed" {
			tx.Rollback()
			return c.Status(402).JSON(fiber.Map{"success": false, "message": "Belum Bayar!"})
		}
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

	// JANGAN UPDATE STATUS SLOT DI SINI!
	// Biarkan IR Sensor (UpdateSlot) yang mengupdate statusnya secara fisik!
	/*
	if err := tx.Model(&models.ParkingSlot{}).Where("id = ?", parkingLog.SlotID).Update("status", false).Error; err != nil {
		tx.Rollback()
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to free slot"})
	}
	*/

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
