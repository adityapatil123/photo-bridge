import api from './api';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Photo,
  PhotosResponse,
  Album,
  AlbumsResponse,
  SearchResponse,
  User,
} from '../types';

// Auth services
export const authService = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post('/api/v1/auth/register', data);
    return response.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/api/v1/auth/login', data);
    return response.data;
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get('/api/v1/auth/profile');
    return response.data;
  },
};

// Photo services
export const photoService = {
  uploadPhoto: async (file: File, title?: string, description?: string): Promise<Photo> => {
    const formData = new FormData();
    formData.append('photo', file);
    if (title) formData.append('title', title);
    if (description) formData.append('description', description);

    const response = await api.post('/api/v1/photos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getPhotos: async (page = 1, limit = 20): Promise<PhotosResponse> => {
    const response = await api.get(`/api/v1/photos?page=${page}&limit=${limit}`);
    return response.data;
  },

  getPhoto: async (id: number): Promise<Photo> => {
    const response = await api.get(`/api/v1/photos/${id}`);
    return response.data;
  },

  updatePhoto: async (
    id: number,
    data: { title?: string; description?: string }
  ): Promise<Photo> => {
    const response = await api.put(`/api/v1/photos/${id}`, data);
    return response.data;
  },

  deletePhoto: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/photos/${id}`);
  },

  getPhotoUrl: (id: number): string => {
    return `${api.defaults.baseURL}/files/photos/${id}`;
  },
};

// Album services
export const albumService = {
  createAlbum: async (data: {
    name: string;
    description?: string;
    is_public?: boolean;
  }): Promise<Album> => {
    const response = await api.post('/api/v1/albums', data);
    return response.data;
  },

  getAlbums: async (): Promise<AlbumsResponse> => {
    const response = await api.get('/api/v1/albums');
    return response.data;
  },

  getAlbum: async (id: number): Promise<Album> => {
    const response = await api.get(`/api/v1/albums/${id}`);
    return response.data;
  },

  updateAlbum: async (
    id: number,
    data: {
      name?: string;
      description?: string;
      is_public?: boolean;
      cover_photo_id?: number;
    }
  ): Promise<Album> => {
    const response = await api.put(`/api/v1/albums/${id}`, data);
    return response.data;
  },

  deleteAlbum: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/albums/${id}`);
  },

  addPhotosToAlbum: async (albumId: number, photoIds: number[]): Promise<void> => {
    await api.post(`/api/v1/albums/${albumId}/photos`, { photo_ids: photoIds });
  },

  removePhotosFromAlbum: async (albumId: number, photoIds: number[]): Promise<void> => {
    await api.delete(`/api/v1/albums/${albumId}/photos`, {
      data: { photo_ids: photoIds },
    });
  },
};

// Search services
export const searchService = {
  searchAll: async (query: string): Promise<SearchResponse> => {
    const response = await api.get(`/api/v1/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },

  searchPhotos: async (query: string, page = 1, limit = 20): Promise<PhotosResponse> => {
    const response = await api.get(
      `/api/v1/search/photos?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
    );
    return response.data;
  },

  searchAlbums: async (query: string): Promise<AlbumsResponse> => {
    const response = await api.get(`/api/v1/search/albums?q=${encodeURIComponent(query)}`);
    return response.data;
  },
};