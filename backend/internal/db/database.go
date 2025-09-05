package db

import (
	"fmt"
	"log"

	"photo-bridge/configs"
	"photo-bridge/internal/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

// InitDatabase initializes the database connection
func InitDatabase(config *configs.Config) {
	var err error

	// Create connection string
	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=%s",
		config.Database.Host,
		config.Database.User,
		config.Database.Password,
		config.Database.DBName,
		config.Database.Port,
		config.Database.SSLMode,
	)

	// Configure GORM logger
	gormConfig := &gorm.Config{}
	if config.Server.GinMode == "debug" {
		gormConfig.Logger = logger.Default.LogMode(logger.Info)
	} else {
		gormConfig.Logger = logger.Default.LogMode(logger.Silent)
	}

	// Connect to database
	DB, err = gorm.Open(postgres.Open(dsn), gormConfig)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	log.Println("Database connection established")
}

// Migrate runs database migrations
func Migrate() error {
	return DB.AutoMigrate(
		&models.User{},
		&models.Photo{},
		&models.PhotoMetadata{},
		&models.Album{},
		&models.AlbumPhoto{},
	)
}

// GetDB returns the database instance
func GetDB() *gorm.DB {
	return DB
}