package models

import (
	"time"

	"gorm.io/gorm"
)

type Photo struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	UserID      uint           `json:"user_id" gorm:"not null;index"`
	Filename    string         `json:"filename" gorm:"not null"`
	OriginalName string        `json:"original_name" gorm:"not null"`
	FilePath    string         `json:"file_path" gorm:"not null"`
	FileSize    int64          `json:"file_size" gorm:"not null"`
	MimeType    string         `json:"mime_type" gorm:"not null"`
	Width       int            `json:"width"`
	Height      int            `json:"height"`
	Title       string         `json:"title"`
	Description string         `json:"description"`
	TakenAt     *time.Time     `json:"taken_at"` // When photo was taken (from EXIF)
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`

	// Relationships
	User   User    `json:"user,omitempty" gorm:"foreignKey:UserID"`
	Albums []Album `json:"albums,omitempty" gorm:"many2many:album_photos;"`
}

// PhotoMetadata represents EXIF and other metadata
type PhotoMetadata struct {
	ID      uint   `json:"id" gorm:"primaryKey"`
	PhotoID uint   `json:"photo_id" gorm:"not null;uniqueIndex"`
	Key     string `json:"key" gorm:"not null"`
	Value   string `json:"value"`

	// Relationship
	Photo Photo `json:"photo,omitempty" gorm:"foreignKey:PhotoID"`
}