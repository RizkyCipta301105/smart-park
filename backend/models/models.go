package models

import (
	"time"
)

type User struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Name      string    `gorm:"not null" json:"name"`
	Email     string    `gorm:"unique;not null" json:"email"`
	Password  string    `gorm:"not null" json:"-"`
	Role      string    `gorm:"type:varchar(20);default:'petugas'" json:"role"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type LocalResident struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	Name         string    `gorm:"not null" json:"name"`
	RfidUID      string    `gorm:"unique;not null" json:"rfid_uid"`
	VehiclePlate string    `json:"vehicle_plate"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type ParkingSlot struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	SlotNumber string    `gorm:"unique;not null" json:"slot_number"`
	Status     bool      `gorm:"default:false" json:"status"` // false=available, true=occupied
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type ParkingLog struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	SlotID        uint      `gorm:"not null" json:"slot_id"`
	ResidentID    *uint     `json:"resident_id"` // null if visitor
	RfidUID       *string   `gorm:"type:varchar(50)" json:"rfid_uid"`
	ResidentType  string    `gorm:"type:varchar(20);not null" json:"resident_type"` // local/visitor
	TimeIn        time.Time `gorm:"default:CURRENT_TIMESTAMP" json:"time_in"`
	TimeOut       *time.Time `json:"time_out"`
	Cost          float64   `gorm:"type:decimal(10,2);default:0.00" json:"cost"`
	PaymentStatus string    `gorm:"type:varchar(20);default:'pending'" json:"payment_status"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type Payment struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	ParkingLogID uint      `gorm:"not null" json:"parking_log_id"`
	Amount       float64   `gorm:"type:decimal(10,2);not null" json:"amount"`
	BarcodeToken string    `gorm:"unique" json:"barcode_token"`
	Status       string    `gorm:"type:varchar(20);default:'pending'" json:"status"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}
