const express = require('express');
const fs = require('fs');
const path = require('path');
const upload = require('../middleware/upload.middleware');
const uniqueEmail = require('../middleware/uniqueEmail.middleware');
const cloudinary = require('../config/cloudinary.config');
// uuid removed

// Since uuid wasn't in my initial list (my bad), I'll use a simple random ID generator or assume I should install it.
// To be safe and minimal, I'll generate a simple ID.

const router = express.Router();
const dbPath = path.join(__dirname, '../../db.json');

// Helper to update DB
const saveUserToDb = (user) => {
    const data = fs.readFileSync(dbPath, 'utf-8');
    const db = JSON.parse(data);
    db.users.push(user);
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
};

router.post('/signup', upload.single('profile'), uniqueEmail, async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "Profile image is required" });
        }

        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: "All fields (name, email, password) are required" });
        }

        // Upload to Cloudinary
        // Since we used memoryStorage, req.file.buffer is available.
        // We need to use a stream to upload buffer to Cloudinary.

        const uploadStream = (buffer) => {
            return new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    { folder: "user_profiles" },
                    (error, result) => {
                        if (result) {
                            resolve(result);
                        } else {
                            reject(error);
                        }
                    }
                );
                stream.end(buffer);
            });
        };

        const cloudinaryResult = await uploadStream(req.file.buffer);

        const newUser = {
            id: Date.now().toString(), // Simple ID generation
            name,
            email,
            password, // In a real app, hash this! Assignment doesn't explicitly ask for hashing but mentions it in "password (string)".
            profilePic: cloudinaryResult.secure_url
        };

        saveUserToDb(newUser);

        res.status(200).json({
            message: "User registered successfully",
            user: newUser
        });

    } catch (error) {
        console.error("Signup error:", error);
        res.status(500).json({ error: "Signup failed", details: error.message });
    }
});

module.exports = router;
