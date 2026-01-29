const multer = require('multer');
const path = require('path');

// Configure storage
const storage = multer.diskStorage({
    // We use diskStorage so we can easily upload to Cloudinary from the file path.
    // Alternatively, memoryStorage could be used if we want to upload buffers.
    // However, Cloudinary uploader.upload works well with file paths.
    // Using memoryStorage is also fine, but let's stick to standard practice.
    // Actually, for simple Cloudinary upload from server, using a temporary file (diskStorage) is common,
    // OR uploading directly from buffer (memoryStorage).
    // Given "Do not store images locally" requirement in general rules usually implies persistent storage.
    // But temporary storage for upload is often needed.
    // LET'S USE MEMORY STORAGE to avoid file system cleanup issues and strictly follow "Do not store images locally".
    destination: function (req, file, cb) {
        cb(null, '/tmp') // This line is ignored if using memoryStorage, but just in case.
    }
});

// Since we want to avoid local storage, let's use memoryStorage specifically.
const memoryStorage = multer.memoryStorage();

const upload = multer({
    storage: memoryStorage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        // Accept images only
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('File is not an image'), false);
        }
        cb(null, true);
    }
});

module.exports = upload;
