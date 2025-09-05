package main

import (
	"log"
	"os"
	"time"

	"photo-bridge/configs"
	"photo-bridge/internal/api"
	"photo-bridge/internal/auth"
	"photo-bridge/internal/db"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	// Load configuration
	config := configs.LoadConfig()

	// Set Gin mode
	gin.SetMode(config.Server.GinMode)

	// Initialize database
	db.InitDatabase(config)

	// Run migrations
	if err := db.Migrate(); err != nil {
		log.Fatal("Failed to run migrations:", err)
	}

	// Create uploads directory
	if err := os.MkdirAll(config.Storage.UploadPath, 0755); err != nil {
		log.Fatal("Failed to create upload directory:", err)
	}

	// Initialize Gin router
	router := gin.Default()

	// Configure CORS
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://127.0.0.1:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Length", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// Initialize handlers
	authHandler := api.NewAuthHandler(config)
	photoHandler := api.NewPhotoHandler(config)
	albumHandler := api.NewAlbumHandler()
	searchHandler := api.NewSearchHandler()

	// Basic health check endpoint
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "ok",
			"message": "Photo Bridge API is running",
		})
	})

	// Public routes (no authentication required)
	public := router.Group("/api/v1")
	{
		public.POST("/auth/register", authHandler.Register)
		public.POST("/auth/login", authHandler.Login)
	}

	// Protected routes (authentication required)
	protected := router.Group("/api/v1")
	protected.Use(auth.AuthMiddleware(config))
	{
		protected.GET("/auth/profile", authHandler.Profile)
		
		// Photo routes
		protected.POST("/photos", photoHandler.UploadPhoto)
		protected.GET("/photos", photoHandler.GetPhotos)
		protected.GET("/photos/:id", photoHandler.GetPhoto)
		protected.PUT("/photos/:id", photoHandler.UpdatePhoto)
		protected.DELETE("/photos/:id", photoHandler.DeletePhoto)

		// Album routes
		protected.POST("/albums", albumHandler.CreateAlbum)
		protected.GET("/albums", albumHandler.GetAlbums)
		protected.GET("/albums/:id", albumHandler.GetAlbum)
		protected.PUT("/albums/:id", albumHandler.UpdateAlbum)
		protected.DELETE("/albums/:id", albumHandler.DeleteAlbum)
		protected.POST("/albums/:id/photos", albumHandler.AddPhotosToAlbum)
		protected.DELETE("/albums/:id/photos", albumHandler.RemovePhotosFromAlbum)

		// Search routes
		protected.GET("/search", searchHandler.SearchAll)
		protected.GET("/search/photos", searchHandler.SearchPhotos)
		protected.GET("/search/albums", searchHandler.SearchAlbums)
	}

	// Public file serving (no auth needed to view photos)
	router.GET("/files/photos/:id", photoHandler.ServePhoto)

	// Start server
	log.Printf("Starting server on port %s", config.Server.Port)
	if err := router.Run(":" + config.Server.Port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}