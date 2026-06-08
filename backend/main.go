package main

import (
	"log"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"

	"smartpark-backend/database"
	"smartpark-backend/models"
	"smartpark-backend/routes"
)

func main() {
	// 1. Connect to Database
	database.Connect()

	// 2. Auto Migrate Schema
	err := database.DB.AutoMigrate(
		&models.User{},
		&models.LocalResident{},
		&models.ParkingSlot{},
		&models.ParkingLog{},
		&models.Payment{},
	)
	if err != nil {
		log.Fatal("Gagal melakukan migrasi database: ", err)
	}

	// 3. Initialize Fiber App
	app := fiber.New()

	// Middleware
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
	}))

	// 4. Setup Routes
	routes.SetupRoutes(app)

	// 5. Start Server
	log.Fatal(app.Listen(":8080"))
}
