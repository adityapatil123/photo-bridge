import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { albumService } from '../services/photoService';
import PhotoGrid from '../components/PhotoGrid';
import { ArrowLeft, Plus, Settings, Share } from 'lucide-react';

const AlbumDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showAddPhotos, setShowAddPhotos] = useState(false);

  const { data: album, isLoading, error, refetch } = useQuery({
    queryKey: ['album', id],
    queryFn: () => albumService.getAlbum(Number(id)),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="flex items-center mb-6">
              <div className="h-6 w-6 bg-gray-300 rounded mr-4"></div>
              <div className="h-8 bg-gray-300 rounded w-1/3"></div>
            </div>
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

  if (error || !album) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Album not found</h2>
          <p className="text-gray-600 mb-4">The album you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/albums')}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Back to Albums
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/albums')}
              className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{album.name}</h1>
              {album.description && (
                <p className="text-gray-600 mt-1">{album.description}</p>
              )}
              <div className="flex items-center mt-2 text-sm text-gray-500">
                <span>{album.photos?.length || 0} photos</span>
                {album.is_public && (
                  <>
                    <span className="mx-2">•</span>
                    <span className="text-green-600">Public</span>
                  </>
                )}
                <span className="mx-2">•</span>
                <span>Created {new Date(album.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setShowAddPhotos(true)}
              className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Photos
            </button>
            <button
              onClick={() => {
                // TODO: Implement share functionality
                console.log('Share album:', album.id);
              }}
              className="flex items-center bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
            >
              <Share className="h-4 w-4 mr-2" />
              Share
            </button>
            <button
              onClick={() => {
                // TODO: Implement settings functionality
                console.log('Album settings:', album.id);
              }}
              className="flex items-center bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
            >
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </button>
          </div>
        </div>

        {/* Photos Grid */}
        <PhotoGrid
          photos={album.photos || []}
          onPhotoUpdate={refetch}
        />

        {/* Add Photos Modal - Placeholder */}
        {showAddPhotos && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Add Photos to Album</h3>
                <p className="text-gray-600 mb-4">
                  This feature will allow you to select photos from your gallery to add to this album.
                  It will be implemented in the next phase.
                </p>
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowAddPhotos(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlbumDetail;