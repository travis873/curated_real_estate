import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight, X as XIcon, Download, FileText, Lock, LogOut, Home, MapPin, Building, Phone, Image as ImageIcon, Eye, Upload, Trash2, Settings, ChevronUp, Key } from 'lucide-react';

// Main App Component
export default function CuratedRealEstate() {
  const [currentPage, setCurrentPage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showAdminFooter, setShowAdminFooter] = useState(false);
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [showKeyboardShortcutHint, setShowKeyboardShortcutHint] = useState(false);
  const [images, setImages] = useState({
    hero: '',
    neighborhood: '',
    studio: '',
    oneBed: '',
    gallery: []
  });
  const [brochure, setBrochure] = useState(null);

  // Check admin authentication on load
  useEffect(() => {
    checkAdminAuth();
    fetchPublicImages();
    fetchBrochure();
  }, []);

  // Keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+Shift+A to open admin panel
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (isAdmin) {
          setShowAdminPanel(true);
        } else {
          setShowAdminLogin(true);
        }
      }
      
      // Escape to close all admin panels
      if (e.key === 'Escape') {
        setShowAdminLogin(false);
        setShowAdminPanel(false);
        setShowAdminFooter(false);
      }
      
      // Ctrl+K for admin controls hint
      if (e.ctrlKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowKeyboardShortcutHint(true);
        setTimeout(() => setShowKeyboardShortcutHint(false), 3000);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdmin]);

  // Handle logo triple click
  useEffect(() => {
    if (logoClickCount >= 3) {
      if (isAdmin) {
        setShowAdminFooter(true);
      } else {
        setShowAdminLogin(true);
      }
      setLogoClickCount(0);
    }
  }, [logoClickCount, isAdmin]);

  const checkAdminAuth = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/admin/verify', {
        credentials: 'include'
      });
      if (response.ok) {
        setIsAdmin(true);
      }
    } catch (error) {
      console.log('Not authenticated');
    }
  };

  const fetchPublicImages = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/public/images');
      const data = await response.json();
      if (data.success) {
        setImages({
          hero: data.images.hero || '',
          neighborhood: data.images.neighborhood || '',
          studio: data.images.studio || '',
          oneBed: data.images.oneBed || '',
          gallery: data.gallery || []
        });
      }
    } catch (error) {
      console.error('Error fetching images:', error);
    }
  };

  const fetchBrochure = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/brochure');
      const data = await response.json();
      if (data.success && data.brochure) {
        setBrochure(data.brochure);
      }
    } catch (error) {
      console.error('Error fetching brochure:', error);
    }
  };

  const handleLoginSuccess = () => {
    setIsAdmin(true);
    setShowAdminLogin(false);
    setShowAdminFooter(false);
  };

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:3001/api/admin/logout', {
        method: 'POST',
        credentials: 'include'
      });
      setIsAdmin(false);
      setShowAdminPanel(false);
      setShowAdminFooter(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleImageUploadSuccess = () => {
    fetchPublicImages();
  };

  const handleBrochureUploadSuccess = (newBrochure) => {
    setBrochure(newBrochure);
  };

  const handleLogoClick = () => {
    setCurrentPage('home');
    setLogoClickCount(prev => {
      const newCount = prev + 1;
      // Reset count after 2 seconds
      setTimeout(() => {
        setLogoClickCount(0);
      }, 2000);
      return newCount;
    });
  };

  const navigation = [
    { name: 'Home', id: 'home', icon: <Home className="h-4 w-4" /> },
    { name: 'Kitusuru', id: 'about', icon: <MapPin className="h-4 w-4" /> },
    { name: 'Project', id: 'project', icon: <Building className="h-4 w-4" /> },
    { name: 'Brochure', id: 'brochure', icon: <FileText className="h-4 w-4" /> },
    { name: 'Contact', id: 'contact', icon: <Phone className="h-4 w-4" /> }
  ];

  return (
    <div className="min-h-screen bg-white relative">
      {/* Admin Login Modal */}
      {showAdminLogin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <AdminLogin 
            onLoginSuccess={handleLoginSuccess}
            onClose={() => setShowAdminLogin(false)}
          />
        </div>
      )}

      {/* Admin Panel Modal */}
      {showAdminPanel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <AdminPanel 
            onClose={() => setShowAdminPanel(false)}
            onImageUploadSuccess={handleImageUploadSuccess}
            onBrochureUploadSuccess={handleBrochureUploadSuccess}
            currentBrochure={brochure}
          />
        </div>
      )}

      {/* Keyboard Shortcut Hint */}
      {showKeyboardShortcutHint && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in">
          <div className="bg-black text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 text-sm">
            <Key className="h-4 w-4" />
            <span>Admin Shortcut: <kbd className="px-1 bg-gray-700 rounded">Ctrl</kbd> + <kbd className="px-1 bg-gray-700 rounded">Shift</kbd> + <kbd className="px-1 bg-gray-700 rounded">A</kbd></span>
          </div>
        </div>
      )}

      {/* Ultra Minimal Admin Indicator - Top Right */}
      {isAdmin && (
        <div className="fixed top-3 right-3 z-40 group">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <div className="absolute top-6 right-0 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            Admin Mode Active
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="border-b border-gray-200 fixed w-full top-0 z-40 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-center h-20">
            <button 
              onClick={handleLogoClick}
              className="text-2xl font-light tracking-wider relative group"
            >
              CURATED
              {/* Secret indicator - only shows on hover */}
              <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="text-[8px] text-gray-400 bg-gray-100 px-1 rounded">
                  {logoClickCount > 0 ? `${3 - logoClickCount} more` : 'admin'}
                </div>
              </div>
            </button>
           
            <div className="hidden md:flex space-x-8">
              {navigation.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`text-sm tracking-wide transition-colors flex items-center space-x-2 ${
                    currentPage === item.id ? 'text-black' : 'text-gray-400 hover:text-black'
                  }`}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden">
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-6 py-4 space-y-3">
              {navigation.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`block w-full text-left py-2 flex items-center space-x-3 ${
                    currentPage === item.id ? 'text-black' : 'text-gray-400'
                  }`}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <div className="pt-20">
        {currentPage === 'home' && (
          <HomePage 
            setCurrentPage={setCurrentPage} 
            images={images} 
            isAdmin={isAdmin} 
            onImageUpload={handleImageUploadSuccess} 
          />
        )}
        {currentPage === 'about' && (
          <AboutKitusuru 
            images={images} 
            isAdmin={isAdmin} 
            onImageUpload={handleImageUploadSuccess} 
          />
        )}
        {currentPage === 'project' && (
          <ProjectPage 
            images={images} 
            isAdmin={isAdmin} 
            onImageUpload={handleImageUploadSuccess} 
          />
        )}
        {currentPage === 'brochure' && (
          <BrochurePage 
            brochure={brochure} 
            isAdmin={isAdmin} 
            onBrochureUpdate={handleBrochureUploadSuccess} 
          />
        )}
        {currentPage === 'contact' && <ContactPage />}
      </div>

      {/* Footer with Hidden Admin Access */}
      <footer className="border-t border-gray-200 mt-32 relative">
        {/* Hidden Admin Access Toggle - Bottom Right */}
        <div className="fixed bottom-4 right-4 z-30 group">
          <button
            onClick={() => setShowAdminFooter(!showAdminFooter)}
            className={`p-2 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 ${
              isAdmin 
                ? showAdminFooter ? 'bg-red-500 hover:bg-red-600' : 'bg-gray-800 hover:bg-gray-900' 
                : 'bg-gray-200 hover:bg-gray-300'
            }`}
            title={isAdmin ? "Admin Controls (Ctrl+Shift+A)" : "Admin Login"}
          >
            {isAdmin ? (
              showAdminFooter ? (
                <XIcon className="h-5 w-5 text-white" />
              ) : (
                <Settings className="h-5 w-5 text-white" />
              )
            ) : (
              <Lock className="h-5 w-5 text-gray-600" />
            )}
          </button>
          {/* Tooltip */}
          <div className="absolute bottom-12 right-0 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            {isAdmin ? "Admin Controls" : "Admin Login"}
          </div>
        </div>

        {/* Hidden Admin Panel in Footer */}
        {showAdminFooter && (
          <div className="fixed inset-x-0 bottom-0 z-40 bg-white border-t border-gray-300 shadow-2xl animate-slide-up">
            <div className="max-w-6xl mx-auto p-4">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <Settings className="h-4 w-4 text-gray-600" />
                  <h3 className="font-medium text-sm text-gray-700">Admin Controls</h3>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setShowKeyboardShortcutHint(true)}
                    className="text-xs text-gray-500 hover:text-gray-700 flex items-center space-x-1"
                    title="Show keyboard shortcuts"
                  >
                    <Key className="h-3 w-3" />
                    <span>Shortcuts</span>
                  </button>
                  <button
                    onClick={() => setShowAdminFooter(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <ChevronUp className="h-5 w-5" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-4">
                {isAdmin ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setShowAdminPanel(true);
                          setShowAdminFooter(false);
                        }}
                        className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 transition-colors flex items-center space-x-2"
                      >
                        <Settings className="h-4 w-4" />
                        <span>Full Admin Panel</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300 transition-colors flex items-center space-x-2"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                    <div className="text-xs text-gray-500 pt-2 border-t border-gray-200 space-y-1">
                      <p>📧 Logged in as: <span className="font-medium">admin@curated.co.ke</span></p>
                      <p>💡 Use page-specific uploaders below each image section.</p>
                      <p>⌨️ Press <kbd className="px-1 bg-gray-100 rounded border">Ctrl</kbd> + <kbd className="px-1 bg-gray-100 rounded border">Shift</kbd> + <kbd className="px-1 bg-gray-100 rounded border">A</kbd> for quick access</p>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        setShowAdminLogin(true);
                        setShowAdminFooter(false);
                      }}
                      className="w-full px-4 py-3 bg-black text-white text-sm rounded hover:bg-gray-800 transition-colors flex items-center justify-center space-x-2"
                    >
                      <Lock className="h-4 w-4" />
                      <span>Admin Login</span>
                    </button>
                    <div className="text-xs text-gray-500 text-center space-y-1">
                      <p>Access admin controls to manage website content</p>
                      <p>Try triple-clicking the CURATED logo or press <kbd className="px-1 bg-gray-100 rounded border">Ctrl</kbd> + <kbd className="px-1 bg-gray-100 rounded border">Shift</kbd> + <kbd className="px-1 bg-gray-100 rounded border">A</kbd></p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Footer Content */}
        <div className={`max-w-6xl mx-auto px-6 py-12 ${showAdminFooter ? 'pb-24' : ''}`}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <p className="text-2xl font-light tracking-wider mb-4">CURATED</p>
              <p className="text-sm text-gray-500">Premier real estate in Nairobi</p>
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-2">CONTACT</p>
              <p className="text-sm">+254 700 000 000</p>
              <p className="text-sm">info@curated.co.ke</p>
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-2">LOCATION</p>
              <p className="text-sm">Kitusuru, Nairobi</p>
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-2">BROCHURE</p>
              {brochure ? (
                <a 
                  href={`http://localhost:3001${brochure.url}`} 
                  download
                  className="inline-flex items-center space-x-2 text-sm text-black hover:opacity-70 transition-opacity"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Brochure</span>
                </a>
              ) : (
                <p className="text-sm text-gray-400">Coming soon</p>
              )}
            </div>
          </div>
          <div className="border-t border-gray-200 mt-12 pt-8">
            <p className="text-xs text-gray-400">© 2026 Curated Real Estate</p>
          </div>
        </div>
      </footer>

      {/* Add CSS for animations */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

// Home Page Component
function HomePage({ setCurrentPage, images, isAdmin, onImageUpload }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleImageUpload = async () => {
    if (!selectedFile || !isAdmin) return;
    
    setUploading(true);
    setUploadError('');
    setUploadSuccess(false);

    const formData = new FormData();
    formData.append('images', selectedFile);
    formData.append('category', 'hero');

    try {
      const response = await fetch('http://localhost:3001/api/images/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setUploadSuccess(true);
        setSelectedFile(null);
        onImageUpload();
        setTimeout(() => setUploadSuccess(false), 3000);
      } else {
        setUploadError(data.error || 'Upload failed');
      }
    } catch (err) {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <div className="max-w-6xl mx-auto px-6 py-32 md:py-48">
        <h1 className="text-5xl md:text-7xl font-light tracking-tight mb-8 max-w-3xl">
          Modern living in Kitusuru
        </h1>
        <p className="text-xl text-gray-500 mb-12 max-w-xl">
          Experience refined simplicity in Nairobi's most prestigious neighborhood.
        </p>
        <button
          onClick={() => setCurrentPage('project')}
          className="inline-flex items-center space-x-2 text-sm tracking-wide border-b-2 border-black pb-1 hover:opacity-50 transition-opacity"
        >
          <span>VIEW PROJECT</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      
      {/* Hero Image */}
      <div className="max-w-6xl mx-auto px-6 mb-32">
        {images.hero ? (
          <div className="relative group">
            <img 
              src={`http://localhost:3001${images.hero}`} 
              alt="Hero" 
              className="w-full aspect-video object-cover"
            />
            {isAdmin && (
              <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                Hero Image (Admin)
              </div>
            )}
          </div>
        ) : (
          <div className="bg-gray-100 aspect-video flex items-center justify-center">
            <p className="text-gray-400 text-sm">Insert your image here</p>
          </div>
        )}
        
        {/* Admin Image Uploader */}
        {isAdmin && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <ImageIcon className="h-5 w-5 text-gray-600" />
                <span className="font-medium text-sm">Upload Hero Image (Admin Only)</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                  disabled={uploading}
                />
                {selectedFile && (
                  <p className="text-xs text-gray-500 mt-1">
                    Selected: {selectedFile.name}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={handleImageUpload}
                  disabled={uploading || !selectedFile}
                  className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {uploading ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>Upload Image</span>
                    </>
                  )}
                </button>
                
                {selectedFile && (
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>

              {uploadError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-sm">
                  ❌ {uploadError}
                </div>
              )}

              {uploadSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded text-sm">
                  ✅ Image uploaded successfully!
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Stats */}
      <div className="max-w-6xl mx-auto px-6 py-24 border-y border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
          <div>
            <p className="text-3xl font-light mb-2">2</p>
            <p className="text-sm text-gray-500">Unit types</p>
          </div>
          <div>
            <p className="text-3xl font-light mb-2">Prime</p>
            <p className="text-sm text-gray-500">Location</p>
          </div>
          <div>
            <p className="text-3xl font-light mb-2">Modern</p>
            <p className="text-sm text-gray-500">Design</p>
          </div>
          <div>
            <p className="text-3xl font-light mb-2">Quality</p>
            <p className="text-sm text-gray-500">Finishes</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// About Kitusuru Component
function AboutKitusuru({ images, isAdmin, onImageUpload }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleImageUpload = async () => {
    if (!selectedFile || !isAdmin) return;
    
    setUploading(true);
    setUploadError('');
    setUploadSuccess(false);

    const formData = new FormData();
    formData.append('images', selectedFile);
    formData.append('category', 'neighborhood');

    try {
      const response = await fetch('http://localhost:3001/api/images/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setUploadSuccess(true);
        setSelectedFile(null);
        onImageUpload();
        setTimeout(() => setUploadSuccess(false), 3000);
      } else {
        setUploadError(data.error || 'Upload failed');
      }
    } catch (err) {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="py-24">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-4xl md:text-6xl font-light mb-16">Kitusuru</h1>
       
        <div className="mb-8">
          {images.neighborhood ? (
            <div className="relative group">
              <img 
                src={`http://localhost:3001${images.neighborhood}`} 
                alt="Kitusuru neighborhood" 
                className="w-full aspect-video object-cover"
              />
              {isAdmin && (
                <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  Neighborhood Image (Admin)
                </div>
              )}
            </div>
          ) : (
            <div className="bg-gray-100 aspect-video flex items-center justify-center">
              <p className="text-gray-400 text-sm">Insert neighborhood image</p>
            </div>
          )}
          
          {/* Admin Image Uploader */}
          {isAdmin && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <ImageIcon className="h-5 w-5 text-gray-600" />
                  <span className="font-medium text-sm">Upload Neighborhood Image (Admin Only)</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                    disabled={uploading}
                  />
                  {selectedFile && (
                    <p className="text-xs text-gray-500 mt-1">
                      Selected: {selectedFile.name}
                    </p>
                  )}
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleImageUpload}
                    disabled={uploading || !selectedFile}
                    className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {uploading ? (
                      <>
                        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        <span>Upload Image</span>
                      </>
                    )}
                  </button>
                  
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {uploadError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-sm">
                    ❌ {uploadError}
                  </div>
                )}

                {uploadSuccess && (
                  <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded text-sm">
                    ✅ Image uploaded successfully!
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="space-y-12 text-gray-700 leading-relaxed">
          <div>
            <h2 className="text-2xl font-light mb-4">Historic neighborhood</h2>
            <p>
              Kitusuru is one of Nairobi's most prestigious residential areas. Nestled in the northern
              suburbs, this leafy neighborhood has long been synonymous with elegance, tranquility,
              and exclusivity.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-light mb-4">Prime location</h2>
            <p>
              Since the colonial era, Kitusuru has been home to diplomats, business leaders, and
              prominent families. The area is characterized by expansive properties, tree-lined
              streets, and proximity to international schools and key amenities.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-light mb-4">Modern living</h2>
            <p>
              Strategically located minutes from the Central Business District, Kitusuru offers
              the perfect balance of urban convenience and suburban serenity. Today, it continues
              to represent some of the most valuable real estate in Nairobi.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Project Page Component
function ProjectPage({ images, isAdmin, onImageUpload }) {
  const [studioUploading, setStudioUploading] = useState(false);
  const [studioFile, setStudioFile] = useState(null);
  const [oneBedUploading, setOneBedUploading] = useState(false);
  const [oneBedFile, setOneBedFile] = useState(null);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const handleStudioUpload = async () => {
    if (!studioFile || !isAdmin) return;
    
    setStudioUploading(true);
    setUploadError('');
    setUploadSuccess('');

    const formData = new FormData();
    formData.append('images', studioFile);
    formData.append('category', 'studio');

    try {
      const response = await fetch('http://localhost:3001/api/images/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setUploadSuccess('Studio image uploaded successfully!');
        setStudioFile(null);
        onImageUpload();
        setTimeout(() => setUploadSuccess(''), 3000);
      } else {
        setUploadError(data.error || 'Upload failed');
      }
    } catch (err) {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setStudioUploading(false);
    }
  };

  const handleOneBedUpload = async () => {
    if (!oneBedFile || !isAdmin) return;
    
    setOneBedUploading(true);
    setUploadError('');
    setUploadSuccess('');

    const formData = new FormData();
    formData.append('images', oneBedFile);
    formData.append('category', 'oneBed');

    try {
      const response = await fetch('http://localhost:3001/api/images/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setUploadSuccess('One bedroom image uploaded successfully!');
        setOneBedFile(null);
        onImageUpload();
        setTimeout(() => setUploadSuccess(''), 3000);
      } else {
        setUploadError(data.error || 'Upload failed');
      }
    } catch (err) {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setOneBedUploading(false);
    }
  };

  const handleGalleryUpload = async () => {
    if (galleryFiles.length === 0 || !isAdmin) return;
    
    setGalleryUploading(true);
    setUploadError('');
    setUploadSuccess('');

    const formData = new FormData();
    galleryFiles.forEach(file => {
      formData.append('images', file);
    });
    formData.append('category', 'gallery');

    try {
      const response = await fetch('http://localhost:3001/api/images/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setUploadSuccess(`${galleryFiles.length} gallery images uploaded successfully!`);
        setGalleryFiles([]);
        onImageUpload();
        setTimeout(() => setUploadSuccess(''), 3000);
      } else {
        setUploadError(data.error || 'Upload failed');
      }
    } catch (err) {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setGalleryUploading(false);
    }
  };

  const removeGalleryImage = async (imageUrl) => {
    if (!isAdmin || !window.confirm('Delete this gallery image?')) return;

    try {
      const response = await fetch('http://localhost:3001/api/images', {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (data.success) {
        const image = data.images.find(img => img.url === imageUrl && img.category === 'gallery');
        if (image) {
          const deleteResponse = await fetch(`http://localhost:3001/api/images/${image.id}`, {
            method: 'DELETE',
            credentials: 'include'
          });
          
          const deleteData = await deleteResponse.json();
          if (deleteData.success) {
            onImageUpload();
          }
        }
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  return (
    <div className="py-24">
      <div className="max-w-6xl mx-auto px-6">
        <h1 className="text-4xl md:text-6xl font-light mb-6">The project</h1>
        <p className="text-xl text-gray-500 mb-24 max-w-2xl">
          Two thoughtfully designed spaces for modern living.
        </p>
        
        {/* Studio */}
        <div className="mb-32">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-8">
            <div className="relative">
              {images.studio ? (
                <div className="relative group">
                  <img 
                    src={`http://localhost:3001${images.studio}`} 
                    alt="Studio" 
                    className="w-full aspect-square object-cover"
                  />
                  {isAdmin && (
                    <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      Studio Image (Admin)
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-gray-100 aspect-square flex items-center justify-center">
                  <p className="text-gray-400 text-sm">Studio image</p>
                </div>
              )}
              
              {/* Studio Uploader */}
              {isAdmin && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="h-5 w-5 text-gray-600" />
                      <span className="font-medium text-sm">Upload Studio Image (Admin Only)</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setStudioFile(e.target.files[0])}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                        disabled={studioUploading}
                      />
                      {studioFile && (
                        <p className="text-xs text-gray-500 mt-1">
                          Selected: {studioFile.name}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={handleStudioUpload}
                        disabled={studioUploading || !studioFile}
                        className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {studioUploading ? (
                          <>
                            <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" />
                            <span>Upload Image</span>
                          </>
                        )}
                      </button>
                      
                      {studioFile && (
                        <button
                          type="button"
                          onClick={() => setStudioFile(null)}
                          className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center">
              <h2 className="text-3xl font-light mb-6">Studio</h2>
              <p className="text-gray-600 mb-8">
                Efficient design for the modern professional. Open-plan living with premium
                finishes and abundant natural light.
              </p>
              <p className="text-4xl font-light mb-8">KES 2,800,000</p>
              <div className="space-y-2 text-sm text-gray-600">
                <p>— Open-plan kitchen and living</p>
                <p>— Premium bathroom fixtures</p>
                <p>— Ample storage</p>
                <p>— Energy-efficient appliances</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* One Bedroom */}
        <div className="mb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="relative md:order-2">
              {images.oneBed ? (
                <div className="relative group">
                  <img 
                    src={`http://localhost:3001${images.oneBed}`} 
                    alt="One bedroom" 
                    className="w-full aspect-square object-cover"
                  />
                  {isAdmin && (
                    <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      One Bedroom Image (Admin)
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-gray-100 aspect-square flex items-center justify-center">
                  <p className="text-gray-400 text-sm">One bedroom image</p>
                </div>
              )}
              
              {/* One Bedroom Uploader */}
              {isAdmin && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="h-5 w-5 text-gray-600" />
                      <span className="font-medium text-sm">Upload One Bedroom Image (Admin Only)</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setOneBedFile(e.target.files[0])}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                        disabled={oneBedUploading}
                      />
                      {oneBedFile && (
                        <p className="text-xs text-gray-500 mt-1">
                          Selected: {oneBedFile.name}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={handleOneBedUpload}
                        disabled={oneBedUploading || !oneBedFile}
                        className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {oneBedUploading ? (
                          <>
                            <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" />
                            <span>Upload Image</span>
                          </>
                        )}
                      </button>
                      
                      {oneBedFile && (
                        <button
                          type="button"
                          onClick={() => setOneBedFile(null)}
                          className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center md:order-1">
              <h2 className="text-3xl font-light mb-6">One bedroom</h2>
              <p className="text-gray-600 mb-8">
                Spacious and sophisticated. Separate living and sleeping areas with premium
                amenities designed for contemporary living.
              </p>
              <p className="text-4xl font-light mb-8">KES 5,500,000</p>
              <div className="space-y-2 text-sm text-gray-600">
                <p>— Master bedroom with ensuite</p>
                <p>— Separate living and dining</p>
                <p>— Modern fitted kitchen</p>
                <p>— Private balcony</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Gallery */}
        <div className="mt-32">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <h2 className="text-2xl font-light">Gallery</h2>
            
            {/* Gallery Uploader */}
            {isAdmin && (
              <div className="w-full md:w-auto">
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="space-y-4">
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => setGalleryFiles(Array.from(e.target.files))}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                        disabled={galleryUploading}
                      />
                      {galleryFiles.length > 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          Selected: {galleryFiles.length} image(s)
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={handleGalleryUpload}
                        disabled={galleryUploading || galleryFiles.length === 0}
                        className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {galleryUploading ? (
                          <>
                            <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" />
                            <span>Upload {galleryFiles.length > 1 ? `${galleryFiles.length} Images` : 'Image'}</span>
                          </>
                        )}
                      </button>
                      
                      {galleryFiles.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setGalleryFiles([])}
                          className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
                        >
                          Clear all
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {uploadError && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-sm mb-4">
              ❌ {uploadError}
            </div>
          )}

          {uploadSuccess && (
            <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded text-sm mb-4">
              ✅ {uploadSuccess}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {images.gallery.length > 0 ? (
              images.gallery.map((url, idx) => (
                <div key={idx} className="relative group">
                  <img 
                    src={`http://localhost:3001${url}`} 
                    alt={`Gallery ${idx + 1}`} 
                    className="w-full aspect-square object-cover"
                  />
                  {isAdmin && (
                    <button
                      onClick={() => removeGalleryImage(url)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <>
                <div className="bg-gray-100 aspect-square flex items-center justify-center">
                  <p className="text-gray-400 text-sm">Image 1</p>
                </div>
                <div className="bg-gray-100 aspect-square flex items-center justify-center">
                  <p className="text-gray-400 text-sm">Image 2</p>
                </div>
                <div className="bg-gray-100 aspect-square flex items-center justify-center">
                  <p className="text-gray-400 text-sm">Image 3</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Brochure Page Component
function BrochurePage({ brochure, isAdmin, onBrochureUpdate }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleFileUpload = async () => {
    if (!selectedFile || !isAdmin) return;

    if (selectedFile.type !== 'application/pdf') {
      setUploadError('Please upload a PDF file');
      return;
    }

    setUploading(true);
    setUploadError('');
    setUploadSuccess(false);

    const formData = new FormData();
    formData.append('brochure', selectedFile);

    try {
      const response = await fetch('http://localhost:3001/api/brochure/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        setUploadSuccess(true);
        setSelectedFile(null);
        onBrochureUpdate(data.brochure);
        setTimeout(() => setUploadSuccess(false), 3000);
      } else {
        setUploadError(data.error || 'Upload failed');
      }
    } catch (error) {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteBrochure = async () => {
    if (!isAdmin || !window.confirm('Are you sure you want to delete the brochure?')) return;

    try {
      const response = await fetch('http://localhost:3001/api/brochure', {
        method: 'DELETE',
        credentials: 'include'
      });

      const data = await response.json();
      if (data.success) {
        onBrochureUpdate(null);
      }
    } catch (error) {
      console.error('Delete brochure error:', error);
    }
  };

  if (!brochure && !isAdmin) {
    return (
      <div className="py-24 text-center">
        <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-light mb-2">Brochure Coming Soon</h2>
        <p className="text-gray-500">Our detailed brochure will be available shortly.</p>
      </div>
    );
  }

  return (
    <div className="py-24">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-4xl md:text-6xl font-light mb-6">Project Brochure</h1>
        <p className="text-xl text-gray-500 mb-12 max-w-2xl">
          Download our detailed brochure for comprehensive information about the project.
        </p>

        {/* Brochure Card */}
        <div className="bg-gray-50 rounded-lg p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-start space-x-4 mb-6 md:mb-0">
              <div className="bg-black p-3 rounded-lg">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-1">
                  {brochure ? brochure.originalName : 'Project Brochure'}
                </h3>
                {brochure && (
                  <>
                    <p className="text-gray-600 mb-1">
                      {(brochure.size / 1024 / 1024).toFixed(2)} MB • PDF Document
                    </p>
                    <p className="text-sm text-gray-500">
                      Updated: {new Date(brochure.uploadedAt).toLocaleDateString()}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {brochure && (
                <>
                  <a
                    href={`http://localhost:3001${brochure.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Eye className="h-5 w-5" />
                    <span>Preview PDF</span>
                  </a>
                  <a
                    href={`http://localhost:3001${brochure.url}`}
                    download
                    className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Download className="h-5 w-5" />
                    <span>Download PDF</span>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Admin Upload Section */}
        {isAdmin && (
          <div className="bg-gray-100 p-6 rounded-lg border border-gray-200">
            <h3 className="font-medium mb-4 flex items-center space-x-2">
              <Upload className="h-5 w-5" />
              <span>Update Brochure (Admin Only)</span>
            </h3>
            
            <div className="space-y-4">
              <div>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                  disabled={uploading}
                />
                {selectedFile && (
                  <p className="text-xs text-gray-500 mt-1">
                    Selected: {selectedFile.name}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={handleFileUpload}
                  disabled={uploading || !selectedFile}
                  className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {uploading ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>Upload Brochure</span>
                    </>
                  )}
                </button>
                
                {selectedFile && (
                  <button
                    onClick={() => setSelectedFile(null)}
                    className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>

              {uploadError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-sm">
                  ❌ {uploadError}
                </div>
              )}

              {uploadSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded text-sm">
                  ✅ Brochure uploaded successfully!
                </div>
              )}

              <p className="text-xs text-gray-500 mt-2">
                Upload a new PDF brochure. This will replace the current brochure.
              </p>
            </div>

            {brochure && (
              <div className="mt-6 pt-6 border-t border-gray-300">
                <button
                  onClick={handleDeleteBrochure}
                  className="px-4 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors flex items-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete Current Brochure</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Brochure Highlights */}
        <div className="mt-16 pt-16 border-t border-gray-200">
          <h2 className="text-2xl font-light mb-8">What's Inside</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                <span className="font-semibold">01</span>
              </div>
              <h3 className="font-medium">Project Overview</h3>
              <p className="text-gray-600 text-sm">
                Comprehensive details about the development, location, and amenities.
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                <span className="font-semibold">02</span>
              </div>
              <h3 className="font-medium">Unit Specifications</h3>
              <p className="text-gray-600 text-sm">
                Detailed floor plans, dimensions, and specifications for each unit type.
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                <span className="font-semibold">03</span>
              </div>
              <h3 className="font-medium">Investment Details</h3>
              <p className="text-gray-600 text-sm">
                Pricing, payment plans, and investment potential analysis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Contact Page Component
function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  
  const handleSubmit = () => {
    if (formData.name && formData.email && formData.phone && formData.message) {
      alert('Thank you. We will contact you shortly.');
      setFormData({ name: '', email: '', phone: '', message: '' });
    } else {
      alert('Please fill in all fields');
    }
  };
  
  return (
    <div className="py-24">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-4xl md:text-6xl font-light mb-24">Get in touch</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="space-y-6">
            <div>
              <label className="block text-xs text-gray-400 mb-2 tracking-wide">NAME</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full border-b border-gray-300 py-2 focus:border-black focus:outline-none transition-colors"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-2 tracking-wide">EMAIL</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full border-b border-gray-300 py-2 focus:border-black focus:outline-none transition-colors"
                placeholder="john@example.com"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-2 tracking-wide">PHONE</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full border-b border-gray-300 py-2 focus:border-black focus:outline-none transition-colors"
                placeholder="+254 700 000 000"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-2 tracking-wide">MESSAGE</label>
              <textarea
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                className="w-full border-b border-gray-300 py-2 focus:border-black focus:outline-none transition-colors resize-none"
                placeholder="Tell us about your inquiry..."
              ></textarea>
            </div>
            <button
              onClick={handleSubmit}
              className="inline-flex items-center space-x-2 text-sm tracking-wide border-b-2 border-black pb-1 hover:opacity-50 transition-opacity mt-6"
            >
              <span>SEND MESSAGE</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-12">
            <div>
              <p className="text-xs text-gray-400 mb-3 tracking-wide">PHONE</p>
              <p className="text-lg">+254 700 000 000</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-3 tracking-wide">EMAIL</p>
              <p className="text-lg">info@curated.co.ke</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-3 tracking-wide">LOCATION</p>
              <p className="text-lg">Kitusuru, Nairobi</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-3 tracking-wide">HOURS</p>
              <p className="text-sm text-gray-600">Monday - Friday: 9:00 - 18:00</p>
              <p className="text-sm text-gray-600">Saturday: 10:00 - 16:00</p>
              <p className="text-sm text-gray-600">Sunday: By appointment</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Admin Login Component
function AdminLogin({ onLoginSuccess, onClose }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3001/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        onLoginSuccess();
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <Lock className="h-6 w-6 text-gray-600" />
            <h2 className="text-xl font-semibold">Admin Login</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
              placeholder="admin@curated.co.ke"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
              placeholder="Enter password"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded text-sm">
              {error}
            </div>
          )}

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 rounded font-medium hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>

          <div className="text-xs text-gray-500 mt-4 p-3 bg-gray-50 rounded">
            <p className="font-semibold mb-1">Demo Credentials:</p>
            <p>Email: admin@curated.co.ke</p>
            <p>Password: admin123</p>
            <p className="mt-2 text-xs">Keyboard Shortcut: Ctrl+Shift+A</p>
          </div>
        </form>
      </div>
    </div>
  );
}

// Admin Panel Component
function AdminPanel({ onClose, onImageUploadSuccess, onBrochureUploadSuccess, currentBrochure }) {
  const [activeTab, setActiveTab] = useState('images');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState('gallery');
  const [selectedFiles, setSelectedFiles] = useState([]);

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

  const handleImageUpload = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    const formData = new FormData();
    
    selectedFiles.forEach(file => {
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
        setSelectedFiles([]);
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
                    onChange={(e) => setSelectedFiles(Array.from(e.target.files))}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                    disabled={uploading}
                  />
                  {selectedFiles.length > 0 && (
                    <p className="text-sm text-gray-500 mt-2">
                      {selectedFiles.length} file(s) selected
                    </p>
                  )}
                </div>

                <button
                  onClick={handleImageUpload}
                  disabled={uploading || selectedFiles.length === 0}
                  className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {uploading ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>Upload Images</span>
                    </>
                  )}
                </button>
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
                          <XIcon className="h-4 w-4" />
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
                      onClick={async () => {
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
                      }}
                      className="px-4 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors flex items-center space-x-2"
                    >
                      <XIcon className="h-4 w-4" />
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
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;

                    if (file.type !== 'application/pdf') {
                      alert('Please upload a PDF file');
                      return;
                    }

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
                      e.target.value = '';
                    }
                  }}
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

export { HomePage, AboutKitusuru, ProjectPage, BrochurePage, ContactPage, AdminLogin, AdminPanel };