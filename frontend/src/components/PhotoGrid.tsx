import React, { useState } from 'react';
import { Photo } from '../types';
import { photoService } from '../services/photoService';
import { MoreVertical, Edit, Trash2, Download, Eye, X } from 'lucide-react';

interface PhotoGridProps {
  photos: Photo[];
  onPhotoUpdate?: () => void;
  onPhotoSelect?: (photo: Photo) => void;
  selectedPhotos?: Photo[];
  selectionMode?: boolean;
}

const PhotoGrid: React.FC<PhotoGridProps> = ({
  photos,
  onPhotoUpdate,
  onPhotoSelect,
  selectedPhotos = [],
  selectionMode = false
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [showDropdown, setShowDropdown] = useState<number | null>(null);

  const handlePhotoClick = (photo: Photo) => {
    if (selectionMode && onPhotoSelect) {
      onPhotoSelect(photo);
    } else {
      setSelectedPhoto(photo);
    }
  };

  const handleDelete = async (photo: Photo) => {
    if (window.confirm('Are you sure you want to delete this photo?')) {
      try {
        await photoService.deletePhoto(photo.id);
        onPhotoUpdate?.();
      } catch (error) {
        console.error('Failed to delete photo:', error);
      }
    }
    setShowDropdown(null);
  };

  const isSelected = (photo: Photo) => {
    return selectedPhotos.some(p => p.id === photo.id);
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className={`relative group bg-white rounded-lg shadow-sm overflow-hidden cursor-pointer transition-transform hover:scale-105 ${
              selectionMode && isSelected(photo) ? 'ring-2 ring-indigo-500' : ''
            }`}
            onClick={() => handlePhotoClick(photo)}
          >
            <div className="aspect-square">
              <img
                src={photoService.getPhotoUrl(photo.id)}
                alt={photo.title || photo.original_name}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            
            {selectionMode && (
              <div className="absolute top-2 left-2">
                <input
                  type="checkbox"
                  checked={isSelected(photo)}
                  onChange={() => onPhotoSelect?.(photo)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}

            {!selectionMode && (
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDropdown(showDropdown === photo.id ? null : photo.id);
                  }}
                  className="bg-black bg-opacity-50 text-white p-1 rounded hover:bg-opacity-75"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
                
                {showDropdown === photo.id && (
                  <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-10 border">
                    <div className="py-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPhoto(photo);
                          setShowDropdown(null);
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // TODO: Implement edit functionality
                          setShowDropdown(null);
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </button>
                      <a
                        href={photoService.getPhotoUrl(photo.id)}
                        download={photo.original_name}
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDropdown(null);
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </a>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(photo);
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="p-3">
              <h3 className="text-sm font-medium text-gray-900 truncate">
                {photo.title || photo.original_name}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(photo.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {photos.length === 0 && (
        <div className="text-center py-12">
          <Eye className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No photos</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by uploading your first photo.
          </p>
        </div>
      )}

      {/* Photo Detail Modal */}
      {selectedPhoto && !selectionMode && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl max-h-full overflow-auto">
            <div className="p-4">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-semibold">
                    {selectedPhoto.title || selectedPhoto.original_name}
                  </h2>
                  <p className="text-gray-500 text-sm">
                    Uploaded on {new Date(selectedPhoto.created_at).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <img
                src={photoService.getPhotoUrl(selectedPhoto.id)}
                alt={selectedPhoto.title || selectedPhoto.original_name}
                className="max-w-full max-h-96 mx-auto rounded"
              />
              
              {selectedPhoto.description && (
                <div className="mt-4">
                  <h3 className="text-sm font-medium text-gray-900">Description</h3>
                  <p className="text-sm text-gray-600 mt-1">{selectedPhoto.description}</p>
                </div>
              )}
              
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">File Size:</span> {(selectedPhoto.file_size / 1024 / 1024).toFixed(2)} MB
                </div>
                <div>
                  <span className="font-medium">Dimensions:</span> {selectedPhoto.width} × {selectedPhoto.height}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PhotoGrid;