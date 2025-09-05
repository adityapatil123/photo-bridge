import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { albumService, photoService } from '../services/photoService';
import { Album } from '../types';
import { Plus, FolderOpen, MoreVertical, Edit, Trash2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

const Albums: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState<number | null>(null);
  const [newAlbum, setNewAlbum] = useState({
    name: '',
    description: '',
    is_public: false,
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['albums'],
    queryFn: () => albumService.getAlbums(),
  });

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await albumService.createAlbum(newAlbum);
      setNewAlbum({ name: '', description: '', is_public: false });
      setShowCreateModal(false);
      refetch();
    } catch (error) {
      console.error('Failed to create album:', error);
    }
  };

  const handleDeleteAlbum = async (album: Album) => {
    if (window.confirm(`Are you sure you want to delete "${album.name}"?`)) {
      try {
        await albumService.deleteAlbum(album.id);
        refetch();
      } catch (error) {
        console.error('Failed to delete album:', error);
      }
    }
    setShowDropdown(null);
  };

  const albums = data?.albums || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-gray-300 rounded-lg h-48"></div>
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
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error loading albums</h2>
          <p className="text-gray-600 mb-4">Something went wrong while loading your albums.</p>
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Albums</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Album
          </button>
        </div>

        {albums.length === 0 ? (
          <div className="text-center py-12">
            <FolderOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No albums</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by creating your first album.
            </p>
            <div className="mt-6">
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Album
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {albums.map((album) => (
              <div key={album.id} className="bg-white rounded-lg shadow-sm overflow-hidden group">
                <Link to={`/albums/${album.id}`}>
                  <div className="aspect-video bg-gray-200 flex items-center justify-center">
                    {album.cover_photo ? (
                      <img
                        src={photoService.getPhotoUrl(album.cover_photo.id)}
                        alt={`${album.name} cover`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FolderOpen className="h-12 w-12 text-gray-400" />
                    )}
                  </div>
                </Link>
                
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <Link to={`/albums/${album.id}`}>
                        <h3 className="text-lg font-medium text-gray-900 truncate hover:text-indigo-600">
                          {album.name}
                        </h3>
                      </Link>
                      {album.description && (
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                          {album.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-400">
                          {album.photos?.length || 0} photos
                        </p>
                        {album.is_public && (
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            Public
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="relative ml-2">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setShowDropdown(showDropdown === album.id ? null : album.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 p-1 rounded"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      
                      {showDropdown === album.id && (
                        <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-10 border">
                          <div className="py-1">
                            <Link
                              to={`/albums/${album.id}`}
                              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              onClick={() => setShowDropdown(null)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Album
                            </Link>
                            <button
                              onClick={() => {
                                // TODO: Implement edit functionality
                                setShowDropdown(null);
                              }}
                              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteAlbum(album)}
                              className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Album Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Album</h3>
                <form onSubmit={handleCreateAlbum}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Album Name
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={newAlbum.name}
                      onChange={(e) => setNewAlbum({ ...newAlbum, name: e.target.value })}
                      placeholder="Enter album name"
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description (Optional)
                    </label>
                    <textarea
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      rows={3}
                      value={newAlbum.description}
                      onChange={(e) => setNewAlbum({ ...newAlbum, description: e.target.value })}
                      placeholder="Enter album description"
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        checked={newAlbum.is_public}
                        onChange={(e) => setNewAlbum({ ...newAlbum, is_public: e.target.checked })}
                      />
                      <span className="ml-2 text-sm text-gray-700">Make album public</span>
                    </label>
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateModal(false);
                        setNewAlbum({ name: '', description: '', is_public: false });
                      }}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700"
                    >
                      Create Album
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Albums;