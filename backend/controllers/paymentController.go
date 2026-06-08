package controllers

import (
	"time"

	"github.com/gofiber/fiber/v2"
	"smartpark-backend/database"
	"smartpark-backend/models"
)

// PaymentVerifyRequest handles barcode checking
type PaymentVerifyRequest struct {
	BarcodeToken string `json:"barcode_token"`
}

// VerifyPayment checks if the barcode is valid and returns the bill
func VerifyPayment(c *fiber.Ctx) error {
	var req PaymentVerifyRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid request"})
	}

	if req.BarcodeToken == "" {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Barcode Token is required"})
	}

	var payment models.Payment
	if err := database.DB.Where("barcode_token = ?", req.BarcodeToken).First(&payment).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"success": false, "message": "Barcode not found"})
	}

	var parkingLog models.ParkingLog
	if err := database.DB.First(&parkingLog, payment.ParkingLogID).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"success": false, "message": "Log not found"})
	}

	// Calculate dynamic duration/cost if still pending
	if payment.Status == "pending" {
		duration := time.Since(parkingLog.TimeIn)
		hours := int(duration.Hours())
		if hours < 1 {
			hours = 1
		}
		// Rp 5000 per jam
		newCost := float64(hours * 5000)
		
		if newCost > payment.Amount {
			payment.Amount = newCost
			parkingLog.Cost = newCost
			database.DB.Save(&payment)
			database.DB.Save(&parkingLog)
		}
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data": fiber.Map{
			"payment_id":    payment.ID,
			"barcode_token": payment.BarcodeToken,
			"amount":        payment.Amount,
			"status":        payment.Status,
			"time_in":       parkingLog.TimeIn,
		},
	})
}

// ConfirmPayment processes the mock payment
func ConfirmPayment(c *fiber.Ctx) error {
	var req PaymentVerifyRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Invalid request"})
	}

	var payment models.Payment
	if err := database.DB.Where("barcode_token = ?", req.BarcodeToken).First(&payment).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"success": false, "message": "Barcode not found"})
	}

	if payment.Status == "completed" {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "Payment already completed"})
	}

	// Mock process: set to completed
	payment.Status = "completed"
	if err := database.DB.Save(&payment).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "Failed to update payment"})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Payment successful. You can now exit the gate.",
	})
}
