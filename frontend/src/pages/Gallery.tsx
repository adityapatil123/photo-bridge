import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import PhotoUpload from '../components/PhotoUpload';
import PhotoGrid from '../components/PhotoGrid';
import { photoService } from '../services/photoService';
import { Photo } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Gallery: React.FC = () => {
  const [page, setPage] = useState(1);
  const [selectedPhotos, setSelectedPhotos] = useState<Photo[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['photos', page],
    queryFn: () => photoService.getPhotos(page, 20),
  });

  const handlePhotoSelect = (photo: Photo) => {
    setSelectedPhotos(prev => {
      const isSelected = prev.some(p => p.id === photo.id);
      if (isSelected) {
        return prev.filter(p => p.id !== photo.id);
      } else {
        return [...prev, photo];
      }
    });
  };

  const handleUploadComplete = () => {
    refetch();
  };

  const photos = data?.photos || [];
  const pagination = data?.pagination;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="aspect-square bg-gray-300 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error loading photos</h2>
          <p className="text-gray-600 mb-4">Something went wrong while loading your photos.</p>
          <button
            onClick={() => refetch()}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">My Photos</h1>
            <div className="flex space-x-2">
              {selectedPhotos.length > 0 && (
                <button
                  onClick={() => {
                    // TODO: Implement bulk actions (add to album, delete, etc.)
                    console.log('Selected photos:', selectedPhotos);
                  }}
                  className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                >
                  Actions ({selectedPhotos.length})
                </button>
              )}
              <button
                onClick={() => {
                  setSelectionMode(!selectionMode);
                  setSelectedPhotos([]);
                }}
                className={`px-4 py-2 rounded ${
                  selectionMode
                    ? 'bg-gray-600 text-white hover:bg-gray-700'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {selectionMode ? 'Cancel Selection' : 'Select Photos'}
              </button>
            </div>
          </div>
          
          <PhotoUpload onUploadComplete={handleUploadComplete} />
        </div>

        <PhotoGrid
          photos={photos}
          onPhotoUpdate={refetch}
          onPhotoSelect={handlePhotoSelect}
          selectedPhotos={selectedPhotos}
          selectionMode={selectionMode}
        />

        {/* Pagination */}
        {pagination && pagination.total_pages > 1 && (
          <div className="mt-8 flex justify-between items-center">
            <div className="text-sm text-gray-700">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
              {pagination.total} photos
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className="flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </button>
              
              <div className="flex space-x-1">
                {[...Array(pagination.total_pages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setPage(i + 1)}
                    className={`px-3 py-2 text-sm font-medium rounded-md ${
                      page === i + 1
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= pagination.total_pages}
                className="flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;