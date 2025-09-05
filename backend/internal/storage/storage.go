package storage

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"io"
	"mime/multipart"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type Storage struct {
	uploadPath string
}

func NewStorage(uploadPath string) *Storage {
	return &Storage{uploadPath: uploadPath}
}

// SaveFile saves an uploaded file and returns the file path and filename
func (s *Storage) SaveFile(file *multipart.FileHeader) (string, string, error) {
	// Generate unique filename
	filename := s.generateUniqueFilename(file.Filename)
	
	// Create year/month directory structure
	now := time.Now()
	subPath := filepath.Join(fmt.Sprintf("%d", now.Year()), fmt.Sprintf("%02d", now.Month()))
	fullPath := filepath.Join(s.uploadPath, subPath)
	
	// Create directory if it doesn't exist
	if err := os.MkdirAll(fullPath, 0755); err != nil {
		return "", "", fmt.Errorf("failed to create directory: %w", err)
	}
	
	// Full file path
	filePath := filepath.Join(fullPath, filename)
	relativePath := filepath.Join(subPath, filename)
	
	// Open uploaded file
	src, err := file.Open()
	if err != nil {
		return "", "", fmt.Errorf("failed to open uploaded file: %w", err)
	}
	defer src.Close()
	
	// Create destination file
	dst, err := os.Create(filePath)
	if err != nil {
		return "", "", fmt.Errorf("failed to create destination file: %w", err)
	}
	defer dst.Close()
	
	// Copy file content
	_, err = io.Copy(dst, src)
	if err != nil {
		return "", "", fmt.Errorf("failed to copy file: %w", err)
	}
	
	return relativePath, filename, nil
}

// DeleteFile removes a file from storage
func (s *Storage) DeleteFile(relativePath string) error {
	fullPath := filepath.Join(s.uploadPath, relativePath)
	return os.Remove(fullPath)
}

// GetFilePath returns the full path for a relative path
func (s *Storage) GetFilePath(relativePath string) string {
	return filepath.Join(s.uploadPath, relativePath)
}

// IsValidImageType checks if the file is a valid image type
func (s *Storage) IsValidImageType(filename string) bool {
	validTypes := []string{".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"}
	ext := strings.ToLower(filepath.Ext(filename))
	
	for _, validType := range validTypes {
		if ext == validType {
			return true
		}
	}
	return false
}

// generateUniqueFilename creates a unique filename using timestamp and random string
func (s *Storage) generateUniqueFilename(originalFilename string) string {
	ext := filepath.Ext(originalFilename)
	
	// Generate random string
	bytes := make([]byte, 8)
	rand.Read(bytes)
	randomString := hex.EncodeToString(bytes)
	
	// Create filename: timestamp_random.ext
	timestamp := time.Now().Unix()
	return fmt.Sprintf("%d_%s%s", timestamp, randomString, ext)
}