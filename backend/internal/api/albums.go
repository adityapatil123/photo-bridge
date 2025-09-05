package api

import (
	"net/http"
	"strconv"

	"photo-bridge/internal/auth"
	"photo-bridge/internal/db"
	"photo-bridge/internal/models"

	"github.com/gin-gonic/gin"
)

type AlbumHandler struct{}

func NewAlbumHandler() *AlbumHandler {
	return &AlbumHandler{}
}

// CreateAlbum creates a new album
func (h *AlbumHandler) CreateAlbum(c *gin.Context) {
	userID := auth.GetUserID(c)

	type CreateAlbumRequest struct {
		Name        string `json:"name" binding:"required"`
		Description string `json:"description"`
		IsPublic    bool   `json:"is_public"`
	}

	var req CreateAlbumRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	album := models.Album{
		UserID:      userID,
		Name:        req.Name,
		Description: req.Description,
		IsPublic:    req.IsPublic,
	}

	if err := db.DB.Create(&album).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create album"})
		return
	}

	c.JSON(http.StatusCreated, album)
}

// GetAlbums returns user's albums
func (h *AlbumHandler) GetAlbums(c *gin.Context) {
	userID := auth.GetUserID(c)

	var albums []models.Album
	result := db.DB.Where("user_id = ?", userID).
		Preload("Photos").
		Order("created_at DESC").
		Find(&albums)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch albums"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"albums": albums})
}

// GetAlbum returns a specific album with its photos
func (h *AlbumHandler) GetAlbum(c *gin.Context) {
	userID := auth.GetUserID(c)
	albumID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid album ID"})
		return
	}

	var album models.Album
	result := db.DB.Where("id = ? AND user_id = ?", albumID, userID).
		Preload("Photos").
		First(&album)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Album not found"})
		return
	}

	c.JSON(http.StatusOK, album)
}

// UpdateAlbum updates album metadata
func (h *AlbumHandler) UpdateAlbum(c *gin.Context) {
	userID := auth.GetUserID(c)
	albumID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid album ID"})
		return
	}

	var album models.Album
	result := db.DB.Where("id = ? AND user_id = ?", albumID, userID).First(&album)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Album not found"})
		return
	}

	type UpdateAlbumRequest struct {
		Name         *string `json:"name"`
		Description  *string `json:"description"`
		IsPublic     *bool   `json:"is_public"`
		CoverPhotoID *uint   `json:"cover_photo_id"`
	}

	var req UpdateAlbumRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update fields if provided
	if req.Name != nil {
		album.Name = *req.Name
	}
	if req.Description != nil {
		album.Description = *req.Description
	}
	if req.IsPublic != nil {
		album.IsPublic = *req.IsPublic
	}
	if req.CoverPhotoID != nil {
		// Verify that the cover photo belongs to the user
		var photo models.Photo
		if err := db.DB.Where("id = ? AND user_id = ?", *req.CoverPhotoID, userID).First(&photo).Error; err == nil {
			album.CoverPhotoID = req.CoverPhotoID
		}
	}

	if err := db.DB.Save(&album).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update album"})
		return
	}

	c.JSON(http.StatusOK, album)
}

// DeleteAlbum deletes an album
func (h *AlbumHandler) DeleteAlbum(c *gin.Context) {
	userID := auth.GetUserID(c)
	albumID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid album ID"})
		return
	}

	var album models.Album
	result := db.DB.Where("id = ? AND user_id = ?", albumID, userID).First(&album)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Album not found"})
		return
	}

	// Delete album (this will also remove album_photos associations due to foreign key constraints)
	if err := db.DB.Delete(&album).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete album"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Album deleted successfully"})
}

// AddPhotosToAlbum adds photos to an album
func (h *AlbumHandler) AddPhotosToAlbum(c *gin.Context) {
	userID := auth.GetUserID(c)
	albumID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid album ID"})
		return
	}

	// Verify album exists and belongs to user
	var album models.Album
	if err := db.DB.Where("id = ? AND user_id = ?", albumID, userID).First(&album).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Album not found"})
		return
	}

	type AddPhotosRequest struct {
		PhotoIDs []uint `json:"photo_ids" binding:"required"`
	}

	var req AddPhotosRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify all photos belong to the user
	var photos []models.Photo
	result := db.DB.Where("id IN ? AND user_id = ?", req.PhotoIDs, userID).Find(&photos)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify photos"})
		return
	}

	if len(photos) != len(req.PhotoIDs) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Some photos not found or don't belong to you"})
		return
	}

	// Add photos to album
	if err := db.DB.Model(&album).Association("Photos").Append(&photos); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add photos to album"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Photos added to album successfully"})
}

// RemovePhotosFromAlbum removes photos from an album
func (h *AlbumHandler) RemovePhotosFromAlbum(c *gin.Context) {
	userID := auth.GetUserID(c)
	albumID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid album ID"})
		return
	}

	// Verify album exists and belongs to user
	var album models.Album
	if err := db.DB.Where("id = ? AND user_id = ?", albumID, userID).First(&album).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Album not found"})
		return
	}

	type RemovePhotosRequest struct {
		PhotoIDs []uint `json:"photo_ids" binding:"required"`
	}

	var req RemovePhotosRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Find photos to remove
	var photos []models.Photo
	db.DB.Where("id IN ?", req.PhotoIDs).Find(&photos)

	// Remove photos from album
	if err := db.DB.Model(&album).Association("Photos").Delete(&photos); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to remove photos from album"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Photos removed from album successfully"})
}