// // server/middleware/upload.js
// const multer = require('multer');
// const { v4: uuidv4 } = require('uuid');
// const cloudinary = require('../config/cloudinary');
// const { CloudinaryStorage } = require('multer-storage-cloudinary');

// // Configure Cloudinary storage
// const storage = new CloudinaryStorage({
//   cloudinary,
//   params: {
//     folder: 'event-posters',
//     format: async (req, file) => 'png', // optional: jpg/png
//     public_id: (req, file) => uuidv4(),
//   },
// });

// const upload = multer({ storage });

// module.exports = upload;


// const multer = require('multer');
// const path = require('path');

// // Configure storage
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, 'uploads/'); // make sure this folder exists
//   },
//   filename: (req, file, cb) => {
//     const uniqueName = Date.now() + '-' + file.originalname;
//     cb(null, uniqueName);
//   }
// });

// const upload = multer({ storage });
// module.exports = upload;

// const multer = require('multer');
// const fs = require('fs');
// const path = require('path');

// const uploadDir = path.join(__dirname, '../uploads');

// // 🔧 Ensure uploads/ folder exists
// if (!fs.existsSync(uploadDir)) {
//   fs.mkdirSync(uploadDir, { recursive: true });
// }

// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, uploadDir);
//   },
//   filename: function (req, file, cb) {
//     const uniqueSuffix = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
//     cb(null, uniqueSuffix);
//   },
// });

// const upload = multer({ storage });

// module.exports = upload;




const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('✅ Created uploads directory:', uploadDir);
}

// Configure local storage as fallback
const localStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileExtension = path.extname(file.originalname);
    const fileName = file.fieldname + '-' + uniqueSuffix + fileExtension;
    console.log('🖼️ [UPLOAD] Generated filename:', fileName);
    cb(null, fileName);
  }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  console.log('🖼️ [UPLOAD] File received:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size
  });
  
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    console.error('❌ [UPLOAD] Invalid file type:', file.mimetype);
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Try Cloudinary first, fallback to local storage
let upload;

try {
  // Check if Cloudinary is configured
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    console.log('☁️ Using Cloudinary storage for uploads');
    const { CloudinaryStorage } = require('multer-storage-cloudinary');
    const cloudinary = require('../config/cloudinary');

    const cloudinaryStorage = new CloudinaryStorage({
      cloudinary,
      params: {
        folder: 'event_posters',
        allowed_formats: ['jpg', 'jpeg', 'png'],
        transformation: [{ width: 800, height: 600, crop: 'limit' }],
      },
    });

    upload = multer({ 
      storage: cloudinaryStorage,
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
    });
  } else {
    throw new Error('Cloudinary not configured');
  }
} catch (error) {
  console.log('⚠️ Cloudinary not available, using local storage:', error.message);
  upload = multer({ 
    storage: localStorage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
  });
}

module.exports = upload;
