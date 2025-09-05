# Photo Bridge

A complete Google Photos clone with backup functionality, built with Go backend and React frontend.

## 🎯 Project Overview

Photo Bridge is a full-stack photo management application that provides:
- **Photo Storage & Management** - Upload, organize, and view your photos
- **Album Creation** - Group photos into organized collections  
- **Search Functionality** - Find photos and albums quickly
- **User Authentication** - Secure user accounts with JWT
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🏗️ Architecture

```
photo-bridge/
├── backend/           # Go API server
│   ├── cmd/server/    # Application entry point
│   ├── internal/      # Private application code
│   ├── configs/       # Configuration management
│   ├── pkg/           # Public utility packages
│   └── README.md      # Backend documentation
│
├── frontend/          # React TypeScript app
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API integration
│   │   ├── context/       # React Context providers
│   │   └── types/         # TypeScript definitions
│   └── README.md          # Frontend documentation
│
└── README.md          # This file
```

## 🚀 Quick Start

### Prerequisites
- **Go 1.25+** for backend
- **Node.js 16+** for frontend  
- **PostgreSQL** database

### 1. Database Setup
```bash
# Start PostgreSQL with Docker
docker run --name photo-bridge-postgres \
  -e POSTGRES_DB=photo_bridge \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -v photo_bridge_data:/var/lib/postgresql/data \
  -d postgres:15
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Update .env with your database credentials
go mod tidy
go run cmd/server/main.go
```
Backend runs on `http://localhost:8080`

### 3. Frontend Setup
```bash
cd frontend
npm install --legacy-peer-deps
cp .env.example .env
npm start
```
Frontend runs on `http://localhost:3000`

## 🛠️ Technology Stack

### Backend (Go)
- **Framework**: Gin HTTP framework
- **Database**: PostgreSQL with GORM ORM
- **Authentication**: JWT tokens
- **File Storage**: Local filesystem
- **Configuration**: Environment variables with godotenv

### Frontend (React)
- **Framework**: React 19 + TypeScript
- **Styling**: Tailwind CSS
- **State Management**: TanStack React Query
- **Routing**: React Router DOM  
- **HTTP Client**: Axios
- **File Upload**: React Dropzone
- **Icons**: Lucide React

## 📋 Features

### Phase 1 (Complete) ✅
- [x] User registration and authentication
- [x] JWT-based secure API access
- [x] Photo upload with drag & drop interface
- [x] Photo gallery with responsive grid layout
- [x] Photo management (view, edit metadata, delete)
- [x] Album creation and management
- [x] Add/remove photos from albums
- [x] Search photos and albums by name/description
- [x] Responsive design for all screen sizes
- [x] File serving and optimization

### Phase 2 (Future Enhancements)
- [ ] **Advanced Search**: Filter by date, size, file type
- [ ] **Bulk Operations**: Multi-select for batch actions
- [ ] **Photo Editing**: Basic crop, rotate, filters
- [ ] **Sharing**: Public album links and social sharing
- [ ] **Comments**: Photo and album comments
- [ ] **Tags**: Photo tagging and tag-based search
- [ ] **Google Photos Integration**: Import from Google Photos
- [ ] **Auto Backup**: Background sync and backup
- [ ] **Mobile Apps**: iOS and Android applications

## 🎨 UI/UX Features

- **Modern Design**: Clean, intuitive interface inspired by Google Photos
- **Responsive Grid**: Automatic layout adjustment for different screen sizes  
- **Drag & Drop**: Easy photo uploading with visual feedback
- **Real-time Updates**: Immediate UI updates after operations
- **Loading States**: Skeleton screens and progress indicators
- **Error Handling**: User-friendly error messages and recovery options

## 🔒 Security

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt encryption for user passwords
- **File Validation**: Server-side file type and size validation
- **API Protection**: All endpoints require authentication
- **CORS**: Proper cross-origin resource sharing configuration

## 📊 Database Schema

### Core Tables
- **Users**: User accounts and profiles
- **Photos**: Photo metadata and file information  
- **Albums**: Photo collections and organization
- **PhotoMetadata**: EXIF and additional photo metadata
- **AlbumPhotos**: Many-to-many relationship between albums and photos

## 🚦 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/profile` - Get user profile

### Photos
- `POST /api/v1/photos` - Upload photo
- `GET /api/v1/photos` - List user's photos
- `GET /api/v1/photos/:id` - Get specific photo
- `PUT /api/v1/photos/:id` - Update photo metadata
- `DELETE /api/v1/photos/:id` - Delete photo

### Albums
- `POST /api/v1/albums` - Create album
- `GET /api/v1/albums` - List user's albums
- `GET /api/v1/albums/:id` - Get album with photos
- `PUT /api/v1/albums/:id` - Update album
- `DELETE /api/v1/albums/:id` - Delete album
- `POST /api/v1/albums/:id/photos` - Add photos to album
- `DELETE /api/v1/albums/:id/photos` - Remove photos from album

### Search
- `GET /api/v1/search?q=query` - Search photos and albums
- `GET /api/v1/search/photos?q=query` - Search photos only
- `GET /api/v1/search/albums?q=query` - Search albums only

## 🎯 Learning Objectives

This project demonstrates:

### Go Backend Development
- RESTful API design and implementation
- Database modeling with GORM
- File upload and storage handling
- JWT authentication and middleware
- Error handling and logging
- Project structure and package organization

### React Frontend Development  
- Modern React with hooks and functional components
- TypeScript for type safety and better developer experience
- State management with React Query
- File upload with drag & drop interface
- Responsive design with Tailwind CSS
- Client-side routing and protected routes

### Full-Stack Integration
- API design and consumption
- Authentication flow between frontend and backend  
- File handling and serving
- Error handling across the stack
- Development workflow and tooling

## 🛡️ Production Considerations

### Scalability
- **CDN**: Use AWS S3 or similar for file storage
- **Database**: Connection pooling and query optimization
- **Caching**: Redis for session management and caching
- **Load Balancing**: Multiple backend instances

### Security Enhancements
- **HTTPS**: SSL/TLS encryption in production
- **Rate Limiting**: Prevent API abuse
- **Input Sanitization**: Additional validation layers
- **File Scanning**: Malware detection for uploads

### Monitoring & Operations
- **Logging**: Structured logging with correlation IDs
- **Metrics**: Application performance monitoring
- **Health Checks**: Kubernetes/Docker health endpoints
- **Backups**: Automated database and file backups

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by Google Photos for UI/UX design
- Built with modern Go and React best practices
- Uses open-source libraries and frameworks

---

**Happy coding!** 🚀📸