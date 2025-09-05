# Photo Bridge Backend

A Google Photos clone backend built with Go, Gin, and PostgreSQL.

## Features

- ✅ User Authentication (JWT-based)
- ✅ Photo Upload & Storage
- ✅ Photo Gallery View with Pagination
- ✅ Album Creation & Management
- ✅ Basic Search (Photos & Albums)
- ✅ File Serving

## Tech Stack

- **Backend**: Go + Gin Framework
- **Database**: PostgreSQL + GORM ORM
- **Authentication**: JWT tokens
- **File Storage**: Local filesystem

## Getting Started

### Prerequisites

- Go 1.25+ installed
- PostgreSQL running locally
- Database named `photo_bridge` created

### Setup

1. **Clone and navigate to backend**
   ```bash
   cd backend
   ```

2. **Copy environment configuration**
   ```bash
   cp .env.example .env
   ```

3. **Update .env file with your database credentials**
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_NAME=photo_bridge
   ```

4. **Install dependencies**
   ```bash
   go mod tidy
   ```

5. **Run the server**
   ```bash
   go run cmd/server/main.go
   ```

The server will start on `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/profile` - Get user profile (protected)

### Photos
- `POST /api/v1/photos` - Upload photo (protected)
- `GET /api/v1/photos` - Get user's photos with pagination (protected)
- `GET /api/v1/photos/:id` - Get specific photo (protected)
- `PUT /api/v1/photos/:id` - Update photo metadata (protected)
- `DELETE /api/v1/photos/:id` - Delete photo (protected)
- `GET /files/photos/:id` - Serve photo file (public)

### Albums
- `POST /api/v1/albums` - Create album (protected)
- `GET /api/v1/albums` - Get user's albums (protected)
- `GET /api/v1/albums/:id` - Get specific album with photos (protected)
- `PUT /api/v1/albums/:id` - Update album (protected)
- `DELETE /api/v1/albums/:id` - Delete album (protected)
- `POST /api/v1/albums/:id/photos` - Add photos to album (protected)
- `DELETE /api/v1/albums/:id/photos` - Remove photos from album (protected)

### Search
- `GET /api/v1/search?q=query` - Search both photos and albums (protected)
- `GET /api/v1/search/photos?q=query` - Search photos only (protected)
- `GET /api/v1/search/albums?q=query` - Search albums only (protected)

### Health Check
- `GET /health` - Server health check

## Example Usage

### Register a new user
```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "first_name": "Test",
    "last_name": "User"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

### Upload a photo (replace TOKEN with your JWT token)
```bash
curl -X POST http://localhost:8080/api/v1/photos \
  -H "Authorization: Bearer TOKEN" \
  -F "photo=@/path/to/your/image.jpg" \
  -F "title=My Photo" \
  -F "description=A beautiful photo"
```

## Project Structure

```
backend/
├── cmd/server/          # Application entry point
├── configs/             # Configuration management
├── internal/            # Private application code
│   ├── api/            # HTTP handlers
│   ├── auth/           # Authentication middleware
│   ├── db/             # Database connection & migrations
│   ├── models/         # Data models
│   └── storage/        # File storage utilities
├── pkg/utils/          # Public utility functions
├── migrations/         # Database migrations (future)
└── uploads/            # File storage directory
```

## Next Steps for Frontend Integration

1. Set up React/Next.js frontend in the `frontend/` directory
2. Create API client to consume these endpoints
3. Implement photo gallery UI
4. Add drag-and-drop upload functionality
5. Build album management interface

## Learning Go Concepts Used

- **Structs & Methods**: Models and handlers
- **Interfaces**: Storage abstraction
- **Goroutines**: Implicit in Gin's request handling
- **Packages**: Organized code structure
- **Error Handling**: Explicit error returns
- **JSON Tags**: Struct field mapping
- **Database ORM**: GORM relationships and queries
- **Middleware**: Authentication layer
- **File I/O**: Photo storage and serving