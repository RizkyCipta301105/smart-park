package database

import (
	"fmt"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func Connect() {
	// TODO: Use environment variables in production (.env)
	dsn := "host=localhost user=rizkycipta dbname=smart_parking port=5432 sslmode=disable"
	
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Gagal terkoneksi ke database! \n", err)
	}

	fmt.Println("Koneksi ke PostgreSQL berhasil!")
	DB = db
}
