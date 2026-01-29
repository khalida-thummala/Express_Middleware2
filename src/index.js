const express = require('express');
const cors = require('cors');
const userRoutes = require('./routes/users.routes');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/users', userRoutes);

// Global Error Handler for Multer
app.use((err, req, res, next) => {
    if (err.message === 'File is not an image') {
        return res.status(400).json({ error: err.message });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File size too large' });
    }
    res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
