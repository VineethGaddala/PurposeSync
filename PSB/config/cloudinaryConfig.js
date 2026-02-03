// config/cloudinaryConfig.js
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
require('dotenv').config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer to send files directly to Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'purposesync_avatars', // The folder name in your Cloudinary dashboard
    allowed_formats: ['jpg', 'png', 'jpeg'],
    // Optional: Transformation to force square aspect ratio + resize
    transformation: [{ width: 500, height: 500, crop: 'fill' }] 
  },
});

const upload = multer({ storage: storage });

module.exports = { upload };