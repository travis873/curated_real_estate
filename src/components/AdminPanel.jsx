import React, { useState, useEffect } from 'react';
import { X, Upload, Trash2, Image as ImageIcon, FileText, Eye, Download } from 'lucide-react';

export default function AdminPanel({ onClose, onImageUploadSuccess, onBrochureUploadSuccess, currentBrochure }) {
  const [activeTab, setActiveTab] = useState('images');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState('gallery');

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/images', {
        credentials: 'include'
      });
      const data = await response.json();
      if (data.success) {
        setImages(data.images);
      }
    } catch (error) {
      console.error('Error fetching images:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (files) => {
    setUploading(true);
    const formData = new FormData();
    
    files.forEach(file => {
      formData.append('images', file);
    });
    formData.append('category', category);

    try {
      const response = await fetch('http://localhost:3001/api/images/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        await fetchImages();
        onImageUploadSuccess();
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return;

    try {
      const response = await fetch(`http://localhost:3001/api/images/${imageId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      const data = await response.json();
      if (data.success) {
        setImages(images.filter(img => img.id !== imageId));
        onImageUploadSuccess();
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleBrochureUpload = async (file) => {
    setUploading(true);
    const formData = new FormData();
    formData.append('brochure', file);

    try {
      const response = await fetch('http://localhost:3001/api/brochure/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        onBrochureUploadSuccess(data.brochure);
      }
    } catch (error) {
      console.error('Brochure upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteBrochure = async () => {
    if (!window.confirm('Are you sure you want to delete the brochure?')) return;

    try {
      const response = await fetch('http://localhost:3001/api/brochure', {
        method: 'DELETE',
        credentials: 'include'
      });

      const data = await response.json();
      if (data.success) {
        onBrochureUploadSuccess(null);
      }
    } catch (error) {
      console.error('Delete brochure error:', error);
    }
  };

  const getCategoryName = (cat) => {
    const names = {
      'hero': 'Hero Image',
      'neighborhood': 'Kitusuru',
      'studio': 'Studio Unit',
      'oneBed': 'One Bedroom',
      'gallery': 'Gallery'
    };
    return names[cat] || cat;
  };

  return (
    <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold">Admin Panel</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-1 px-6">
          <button
            onClick={() => setActiveTab('images')}
            className={`px-4 py-3 font-medium text-sm transition-colors ${
              activeTab === 'images' 
                ? 'border-b-2 border-black text-black' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <ImageIcon className="h-4 w-4" />
              <span>Image Management</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('brochure')}
            className={`px-4 py-3 font-medium text-sm transition-colors ${
              activeTab === 'brochure' 
                ? 'border-b-2 border-black text-black' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Brochure</span>
            </div>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
        {activeTab === 'images' && (
          <div className="space-y-6">
            {/* Upload Section */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-medium mb-4">Upload New Images</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                  >
                    <option value="gallery">Gallery</option>
                    <option value="hero">Hero Image</option>
                    <option value="neighborhood">Kitusuru Neighborhood</option>
                    <option value="studio">Studio Unit</option>
                    <option value="oneBed">One Bedroom Unit</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Images (Multiple allowed)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleImageUpload(Array.from(e.target.files))}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                    disabled={uploading}
                  />
                  {uploading && (
                    <p className="text-sm text-gray-500 mt-2">Uploading images...</p>
                  )}
                </div>
              </div>
            </div>

            {/* Images List */}
            <div>
              <h3 className="font-medium mb-4">Uploaded Images ({images.length})</h3>
              
              {loading ? (
                <p className="text-gray-500">Loading images...</p>
              ) : images.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No images uploaded yet</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {images.map((image) => (
                    <div key={image.id} className="border rounded-lg overflow-hidden group">
                      <div className="aspect-square bg-gray-100 relative">
                        <img
                          src={`http://localhost:3001${image.url}`}
                          alt={image.originalName}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200" />
                        <button
                          onClick={() => handleDeleteImage(image.id)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-medium truncate">{image.originalName}</p>
                        <p className="text-xs text-gray-500">{getCategoryName(image.category)}</p>
                        <p className="text-xs text-gray-500">{(image.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'brochure' && (
          <div className="space-y-6">
            {/* Current Brochure */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-medium mb-4">Current Brochure</h3>
              
              {currentBrochure ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{currentBrochure.originalName}</p>
                      <p className="text-sm text-gray-500">
                        {(currentBrochure.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <p className="text-sm text-gray-500">
                        Uploaded: {new Date(currentBrochure.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <a
                        href={`http://localhost:3001${currentBrochure.url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-gray-200 rounded text-sm hover:bg-gray-300 transition-colors flex items-center space-x-1"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Preview</span>
                      </a>
                      <a
                        href={`http://localhost:3001${currentBrochure.url}`}
                        download
                        className="px-3 py-1.5 bg-black text-white rounded text-sm hover:bg-gray-800 transition-colors flex items-center space-x-1"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download</span>
                      </a>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-200">
                    <button
                      onClick={handleDeleteBrochure}
                      className="px-4 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors flex items-center space-x-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete Brochure</span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">No brochure uploaded yet.</p>
              )}
            </div>

            {/* Upload New Brochure */}
            <div className="border-t pt-6">
              <h3 className="font-medium mb-4">Upload New Brochure (PDF only)</h3>
              
              <div className="space-y-4">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => handleBrochureUpload(e.target.files[0])}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                  disabled={uploading}
                />
                {uploading && (
                  <p className="text-sm text-gray-500">Uploading brochure...</p>
                )}
                <p className="text-xs text-gray-500">
                  Maximum file size: 20MB. Only PDF files are accepted.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}