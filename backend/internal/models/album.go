package models

import (
	"time"

	"gorm.io/gorm"
)

type Album struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	UserID      uint           `json:"user_id" gorm:"not null;index"`
	Name        string         `json:"name" gorm:"not null"`
	Description string         `json:"description"`
	CoverPhotoID *uint         `json:"cover_photo_id"`
	IsPublic    bool           `json:"is_public" gorm:"default:false"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`

	// Relationships
	User       User    `json:"user,omitempty" gorm:"foreignKey:UserID"`
	Photos     []Photo `json:"photos,omitempty" gorm:"many2many:album_photos;"`
	CoverPhoto *Photo  `json:"cover_photo,omitempty" gorm:"foreignKey:CoverPhotoID"`
}

// AlbumPhoto represents the many-to-many relationship between albums and photos
type AlbumPhoto struct {
	AlbumID   uint      `json:"album_id" gorm:"primaryKey"`
	PhotoID   uint      `json:"photo_id" gorm:"primaryKey"`
	AddedAt   time.Time `json:"added_at" gorm:"autoCreateTime"`
	
	// Relationships
	Album Album `json:"album,omitempty" gorm:"foreignKey:AlbumID"`
	Photo Photo `json:"photo,omitempty" gorm:"foreignKey:PhotoID"`
}