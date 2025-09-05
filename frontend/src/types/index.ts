export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: number;
  user_id: number;
  filename: string;
  original_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  width: number;
  height: number;
  title: string;
  description: string;
  taken_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Album {
  id: number;
  user_id: number;
  name: string;
  description: string;
  cover_photo_id?: number;
  is_public: boolean;
  created_at: string;
  updated_at: string;
  photos?: Photo[];
  cover_photo?: Photo;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface PhotosResponse {
  photos: Photo[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface AlbumsResponse {
  albums: Album[];
}

export interface SearchResponse {
  photos: Photo[];
  albums: Album[];
  query: string;
}