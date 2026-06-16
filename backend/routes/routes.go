package routes

import (
	"github.com/gofiber/fiber/v2"
	"smartpark-backend/controllers"
)

func SetupRoutes(app *fiber.App) {
	api := app.Group("/api")
	
	// Gate routes
	api.Post("/gate/entry", controllers.GateEntry)
	api.Post("/gate/exit", controllers.GateExit)
	
	// Dashboard / Slots routes
	api.Get("/slots", controllers.GetAllSlots)

	// Payment routes
	api.Post("/payment/verify", controllers.VerifyPayment)
	api.Post("/payment/confirm", controllers.ConfirmPayment)

	// Dashboard route
	api.Get("/dashboard/stats", controllers.GetDashboardStats)
	api.Get("/logs", controllers.GetAllLogs)
	api.Get("/payment/active-visitors", controllers.GetActiveVisitors)
	api.Post("/slots/update", controllers.UpdateSlot)
}
