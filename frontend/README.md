# Photo Bridge Frontend

A React TypeScript frontend for the Photo Bridge application - a Google Photos clone with backup functionality.

## Features

- ✅ **User Authentication** - Login/Register with JWT tokens
- ✅ **Photo Management** - Upload, view, edit, and delete photos
- ✅ **Drag & Drop Upload** - Easy photo uploading with progress indicators
- ✅ **Photo Gallery** - Grid view with pagination and photo details
- ✅ **Album Management** - Create, manage, and organize photos in albums
- ✅ **Search Functionality** - Search photos and albums by name/description
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile

## Tech Stack

- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS
- **State Management**: TanStack React Query
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **File Upload**: React Dropzone
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 16+ installed
- Backend server running on port 8080

### Installation

1. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

The app will open at `http://localhost:3000`

## Environment Variables

```env
REACT_APP_API_URL=http://localhost:8080
```

## Key Components

### Pages
- `Login/Register` - Authentication screens
- `Gallery` - Main photo grid with upload
- `Albums` - Album management
- `AlbumDetail` - Individual album view
- `Search` - Search photos and albums

### Components  
- `PhotoGrid` - Responsive photo gallery
- `PhotoUpload` - Drag & drop upload with progress
- `SearchBar` - Search input component
- `Layout` - Navigation and app structure

## API Integration

All API calls are in `services/photoService.ts`:
- Authentication (login, register, profile)
- Photo management (upload, list, update, delete)
- Album management (create, manage photos)
- Search functionality

## Available Scripts

- `npm start` - Development server
- `npm run build` - Production build
- `npm test` - Run tests

## Project Structure

```
src/
├── components/     # Reusable components
├── pages/         # Page components  
├── services/      # API services
├── context/       # React Context
├── types/         # TypeScript types
└── App.tsx       # Main app with routing
```

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).
