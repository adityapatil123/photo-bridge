package api

import (
	"image"
	_ "image/gif"
	_ "image/jpeg"
	_ "image/png"
	"net/http"
	"os"
	"path/filepath"
	"strconv"

	"photo-bridge/configs"
	"photo-bridge/internal/auth"
	"photo-bridge/internal/db"
	"photo-bridge/internal/models"
	"photo-bridge/internal/storage"

	"github.com/gin-gonic/gin"
)

type PhotoHandler struct {
	config  *configs.Config
	storage *storage.Storage
}

func NewPhotoHandler(config *configs.Config) *PhotoHandler {
	return &PhotoHandler{
		config:  config,
		storage: storage.NewStorage(config.Storage.UploadPath),
	}
}

// UploadPhoto handles photo upload
func (h *PhotoHandler) UploadPhoto(c *gin.Context) {
	userID := auth.GetUserID(c)

	// Get the uploaded file
	file, err := c.FormFile("photo")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	// Check file size
	if file.Size > h.config.Storage.MaxUploadSize {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File too large"})
		return
	}

	// Validate file type
	if !h.storage.IsValidImageType(file.Filename) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file type. Only images are allowed"})
		return
	}

	// Save file to storage
	relativePath, filename, err := h.storage.SaveFile(file)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
		return
	}

	// Get image dimensions
	width, height := h.getImageDimensions(filepath.Join(h.config.Storage.UploadPath, relativePath))

	// Get optional form fields
	title := c.PostForm("title")
	description := c.PostForm("description")

	// Create photo record in database
	photo := models.Photo{
		UserID:       userID,
		Filename:     filename,
		OriginalName: file.Filename,
		FilePath:     relativePath,
		FileSize:     file.Size,
		MimeType:     file.Header.Get("Content-Type"),
		Width:        width,
		Height:       height,
		Title:        title,
		Description:  description,
	}

	if err := db.DB.Create(&photo).Error; err != nil {
		// Clean up uploaded file if database insert fails
		h.storage.DeleteFile(relativePath)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save photo record"})
		return
	}

	c.JSON(http.StatusCreated, photo)
}

// GetPhotos returns user's photos with pagination
func (h *PhotoHandler) GetPhotos(c *gin.Context) {
	userID := auth.GetUserID(c)

	// Parse pagination parameters
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	offset := (page - 1) * limit

	var photos []models.Photo
	var total int64

	// Get total count
	db.DB.Model(&models.Photo{}).Where("user_id = ?", userID).Count(&total)

	// Get photos with pagination
	result := db.DB.Where("user_id = ?", userID).
		Order("created_at DESC").
		Offset(offset).
		Limit(limit).
		Find(&photos)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch photos"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"photos": photos,
		"pagination": gin.H{
			"page":        page,
			"limit":       limit,
			"total":       total,
			"total_pages": (total + int64(limit) - 1) / int64(limit),
		},
	})
}

// GetPhoto returns a specific photo
func (h *PhotoHandler) GetPhoto(c *gin.Context) {
	userID := auth.GetUserID(c)
	photoID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid photo ID"})
		return
	}

	var photo models.Photo
	result := db.DB.Where("id = ? AND user_id = ?", photoID, userID).First(&photo)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Photo not found"})
		return
	}

	c.JSON(http.StatusOK, photo)
}

// UpdatePhoto updates photo metadata
func (h *PhotoHandler) UpdatePhoto(c *gin.Context) {
	userID := auth.GetUserID(c)
	photoID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid photo ID"})
		return
	}

	var photo models.Photo
	result := db.DB.Where("id = ? AND user_id = ?", photoID, userID).First(&photo)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Photo not found"})
		return
	}

	type UpdateRequest struct {
		Title       *string `json:"title"`
		Description *string `json:"description"`
	}

	var req UpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update fields if provided
	if req.Title != nil {
		photo.Title = *req.Title
	}
	if req.Description != nil {
		photo.Description = *req.Description
	}

	if err := db.DB.Save(&photo).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update photo"})
		return
	}

	c.JSON(http.StatusOK, photo)
}

// DeletePhoto deletes a photo
func (h *PhotoHandler) DeletePhoto(c *gin.Context) {
	userID := auth.GetUserID(c)
	photoID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid photo ID"})
		return
	}

	var photo models.Photo
	result := db.DB.Where("id = ? AND user_id = ?", photoID, userID).First(&photo)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Photo not found"})
		return
	}

	// Delete file from storage
	if err := h.storage.DeleteFile(photo.FilePath); err != nil {
		// Log the error but continue with database deletion
		// File might already be deleted or missing
	}

	// Delete from database
	if err := db.DB.Delete(&photo).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete photo"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Photo deleted successfully"})
}

// ServePhoto serves photo files
func (h *PhotoHandler) ServePhoto(c *gin.Context) {
	photoID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid photo ID"})
		return
	}

	var photo models.Photo
	result := db.DB.First(&photo, photoID)
	if result.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Photo not found"})
		return
	}

	fullPath := h.storage.GetFilePath(photo.FilePath)
	c.File(fullPath)
}

// getImageDimensions returns the width and height of an image
func (h *PhotoHandler) getImageDimensions(filePath string) (int, int) {
	file, err := os.Open(filePath)
	if err != nil {
		return 0, 0
	}
	defer file.Close()

	img, _, err := image.DecodeConfig(file)
	if err != nil {
		return 0, 0
	}

	return img.Width, img.Height
}