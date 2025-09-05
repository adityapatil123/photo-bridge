package api

import (
	"net/http"
	"strconv"
	"strings"

	"photo-bridge/internal/auth"
	"photo-bridge/internal/db"
	"photo-bridge/internal/models"

	"github.com/gin-gonic/gin"
)

type SearchHandler struct{}

func NewSearchHandler() *SearchHandler {
	return &SearchHandler{}
}

// SearchPhotos searches photos by title, description, and filename
func (h *SearchHandler) SearchPhotos(c *gin.Context) {
	userID := auth.GetUserID(c)
	query := strings.TrimSpace(c.Query("q"))

	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Search query is required"})
		return
	}

	// Parse pagination parameters
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	offset := (page - 1) * limit

	var photos []models.Photo
	var total int64

	// Create search pattern for ILIKE (case-insensitive)
	searchPattern := "%" + query + "%"

	// Count total results
	db.DB.Model(&models.Photo{}).
		Where("user_id = ? AND (title ILIKE ? OR description ILIKE ? OR original_name ILIKE ?)", 
			userID, searchPattern, searchPattern, searchPattern).
		Count(&total)

	// Get photos with search and pagination
	result := db.DB.Where("user_id = ? AND (title ILIKE ? OR description ILIKE ? OR original_name ILIKE ?)", 
		userID, searchPattern, searchPattern, searchPattern).
		Order("created_at DESC").
		Offset(offset).
		Limit(limit).
		Find(&photos)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to search photos"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"photos": photos,
		"query":  query,
		"pagination": gin.H{
			"page":        page,
			"limit":       limit,
			"total":       total,
			"total_pages": (total + int64(limit) - 1) / int64(limit),
		},
	})
}

// SearchAlbums searches albums by name and description
func (h *SearchHandler) SearchAlbums(c *gin.Context) {
	userID := auth.GetUserID(c)
	query := strings.TrimSpace(c.Query("q"))

	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Search query is required"})
		return
	}

	var albums []models.Album

	// Create search pattern for ILIKE (case-insensitive)
	searchPattern := "%" + query + "%"

	// Get albums with search
	result := db.DB.Where("user_id = ? AND (name ILIKE ? OR description ILIKE ?)", 
		userID, searchPattern, searchPattern).
		Preload("Photos").
		Order("created_at DESC").
		Find(&albums)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to search albums"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"albums": albums,
		"query":   query,
	})
}

// SearchAll searches both photos and albums
func (h *SearchHandler) SearchAll(c *gin.Context) {
	userID := auth.GetUserID(c)
	query := strings.TrimSpace(c.Query("q"))

	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Search query is required"})
		return
	}

	var photos []models.Photo
	var albums []models.Album

	// Create search pattern for ILIKE (case-insensitive)
	searchPattern := "%" + query + "%"

	// Search photos
	db.DB.Where("user_id = ? AND (title ILIKE ? OR description ILIKE ? OR original_name ILIKE ?)", 
		userID, searchPattern, searchPattern, searchPattern).
		Order("created_at DESC").
		Limit(10).
		Find(&photos)

	// Search albums
	db.DB.Where("user_id = ? AND (name ILIKE ? OR description ILIKE ?)", 
		userID, searchPattern, searchPattern).
		Order("created_at DESC").
		Limit(10).
		Find(&albums)

	c.JSON(http.StatusOK, gin.H{
		"photos": photos,
		"albums": albums,
		"query":  query,
	})
}