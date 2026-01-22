const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Simple in-memory database (in production, use MongoDB/PostgreSQL)
const db = {
  admin: {
    id: 1,
    email: 'admin@curated.co.ke',
    passwordHash: bcrypt.hashSync('admin123', 10)
  },
  images: {},
  brochure: null
};

const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(403).json({ success: false, error: 'Invalid or expired token' });
  }
};

// Create uploads folder if it doesn't exist
const uploadDir = path.join(__dirname, 'uploads');
const imagesDir = path.join(uploadDir, 'images');
const brochuresDir = path.join(uploadDir, 'brochures');

// Function to ensure directory exists
const ensureDirectoryExists = (dir) => {
  if (!fs.existsSync(dir)) {
    console.log(`Creating directory: ${dir}`);
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Ensure all directories exist on startup
ensureDirectoryExists(uploadDir);
ensureDirectoryExists(imagesDir);
ensureDirectoryExists(brochuresDir);

console.log('Directories created:');
console.log('- Uploads:', uploadDir);
console.log('- Images:', imagesDir);
console.log('- Brochures:', brochuresDir);

// Serve uploaded images statically
app.use('/uploads/images', express.static(imagesDir));
app.use('/uploads/brochures', express.static(brochuresDir));

// Configure Multer for images with directory check
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureDirectoryExists(imagesDir);
    cb(null, imagesDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4().slice(0, 8)}-${file.originalname.replace(/\s+/g, '-')}`;
    cb(null, uniqueName);
  }
});

// Configure Multer for brochures with directory check
const brochureStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureDirectoryExists(brochuresDir);
    cb(null, brochuresDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4().slice(0, 8)}-${file.originalname.replace(/\s+/g, '-')}`;
    cb(null, uniqueName);
  }
});

const imageUpload = multer({ 
  storage: imageStorage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.'));
    }
  }
});

const brochureUpload = multer({ 
  storage: brochureStorage,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed for brochures'));
    }
  }
});

// Error handling middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.error('Multer error:', err);
    return res.status(400).json({ 
      success: false, 
      error: `File upload error: ${err.message}` 
    });
  } else if (err) {
    console.error('Upload error:', err);
    return res.status(400).json({ 
      success: false, 
      error: err.message 
    });
  }
  next();
};

// Admin Authentication Routes
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (email !== db.admin.email) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    
    const passwordValid = await bcrypt.compare(password, db.admin.passwordHash);
    if (!passwordValid) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { userId: db.admin.id, email: db.admin.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000
    });
    
    res.json({ 
      success: true, 
      user: { id: db.admin.id, email: db.admin.email },
      token 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Login failed' });
  }
});

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
});

app.get('/api/admin/verify', authenticateToken, (req, res) => {
  res.json({ 
    success: true, 
    user: { id: db.admin.id, email: db.admin.email }
  });
});

// Image Management Routes
app.post('/api/images/upload', authenticateToken, imageUpload.array('images', 10), handleMulterError, (req, res) => {
  try {
    console.log('Image upload request received:', {
      files: req.files?.length,
      category: req.body.category,
      body: req.body
    });

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, error: 'No files uploaded' });
    }
    
    const uploadedImages = req.files.map(file => ({
      id: uuidv4(),
      filename: file.filename,
      originalName: file.originalname,
      url: `/uploads/images/${file.filename}`,
      size: file.size,
      mimetype: file.mimetype,
      uploadedAt: new Date().toISOString(),
      category: req.body.category || 'gallery'
    }));
    
    // Store in database
    uploadedImages.forEach(img => {
      db.images[img.id] = img;
    });
    
    console.log('Uploaded images:', uploadedImages);
    
    res.json({ 
      success: true, 
      images: uploadedImages,
      count: uploadedImages.length
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/images', authenticateToken, (req, res) => {
  try {
    const images = Object.values(db.images);
    res.json({ success: true, images });
  } catch (error) {
    console.error('Get images error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/images/:id', authenticateToken, (req, res) => {
  try {
    const imageId = req.params.id;
    const image = db.images[imageId];
    
    if (!image) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }
    
    // Delete file from filesystem
    const filePath = path.join(imagesDir, image.filename);
    fs.unlink(filePath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error('Error deleting file:', err);
      }
    });
    
    // Delete from database
    delete db.images[imageId];
    
    res.json({ success: true, message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Brochure Management Routes
app.post('/api/brochure/upload', authenticateToken, brochureUpload.single('brochure'), handleMulterError, (req, res) => {
  try {
    console.log('Brochure upload request received:', {
      file: req.file,
      brochuresDir: brochuresDir
    });

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }
    
    // Check if file was actually saved
    const filePath = path.join(brochuresDir, req.file.filename);
    if (!fs.existsSync(filePath)) {
      console.error('File not saved to disk:', filePath);
      return res.status(500).json({ success: false, error: 'File save failed' });
    }
    
    // Delete old brochure if exists
    if (db.brochure) {
      const oldPath = path.join(brochuresDir, db.brochure.filename);
      fs.unlink(oldPath, (err) => {
        if (err && err.code !== 'ENOENT') {
          console.error('Error deleting old brochure:', err);
        }
      });
    }
    
    db.brochure = {
      id: uuidv4(),
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: `/uploads/brochures/${req.file.filename}`,
      size: req.file.size,
      uploadedAt: new Date().toISOString()
    };
    
    console.log('Brochure saved:', db.brochure);
    
    res.json({ 
      success: true, 
      brochure: db.brochure 
    });
  } catch (error) {
    console.error('Brochure upload error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/brochure', (req, res) => {
  res.json({ 
    success: true, 
    brochure: db.brochure 
  });
});

app.delete('/api/brochure', authenticateToken, (req, res) => {
  try {
    if (!db.brochure) {
      return res.status(404).json({ success: false, error: 'No brochure found' });
    }
    
    const filePath = path.join(brochuresDir, db.brochure.filename);
    fs.unlink(filePath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error('Error deleting brochure:', err);
      }
    });
    
    db.brochure = null;
    
    res.json({ success: true, message: 'Brochure deleted successfully' });
  } catch (error) {
    console.error('Delete brochure error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Public image endpoints
app.get('/api/public/images', (req, res) => {
  try {
    const images = Object.values(db.images);
    
    const groupedImages = {};
    const heroImage = images.find(img => img.category === 'hero');
    const neighborhoodImage = images.find(img => img.category === 'neighborhood');
    const studioImage = images.find(img => img.category === 'studio');
    const oneBedImage = images.find(img => img.category === 'oneBed');
    
    if (heroImage) groupedImages.hero = heroImage.url;
    if (neighborhoodImage) groupedImages.neighborhood = neighborhoodImage.url;
    if (studioImage) groupedImages.studio = studioImage.url;
    if (oneBedImage) groupedImages.oneBed = oneBedImage.url;
    
    const galleryImages = images
      .filter(img => img.category === 'gallery')
      .map(img => img.url);
    
    res.json({ 
      success: true, 
      images: groupedImages,
      gallery: galleryImages
    });
  } catch (error) {
    console.error('Public images error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    directories: {
      uploads: uploadDir,
      images: imagesDir,
      brochures: brochuresDir,
      imagesExists: fs.existsSync(imagesDir),
      brochuresExists: fs.existsSync(brochuresDir)
    }
  });
});

// Debug endpoint to list files
app.get('/api/debug/files', (req, res) => {
  try {
    const imageFiles = fs.readdirSync(imagesDir);
    const brochureFiles = fs.readdirSync(brochuresDir);
    
    res.json({
      success: true,
      images: {
        directory: imagesDir,
        files: imageFiles
      },
      brochures: {
        directory: brochuresDir,
        files: brochureFiles
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📁 Upload directories:`);
  console.log(`   - Uploads: ${uploadDir}`);
  console.log(`   - Images: ${imagesDir} (exists: ${fs.existsSync(imagesDir)})`);
  console.log(`   - Brochures: ${brochuresDir} (exists: ${fs.existsSync(brochuresDir)})`);
  console.log(`🔐 Admin credentials:`);
  console.log(`   - Email: admin@curated.co.ke`);
  console.log(`   - Password: admin123`);
  console.log(`\n🚀 Ready to accept requests!`);
});