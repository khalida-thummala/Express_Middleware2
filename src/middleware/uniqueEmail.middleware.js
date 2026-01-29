const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../../db.json');

const uniqueEmail = (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        // If email is missing, let the controller handle validation or fail there, 
        // but for unique check we can't check null.
        // Ideally we should probably error here if strict.
        return res.status(400).json({ error: "Email is required" });
    }

    try {
        const data = fs.readFileSync(dbPath, 'utf-8');
        const db = JSON.parse(data);

        const userExists = db.users.find(user => user.email === email);

        if (userExists) {
            return res.status(409).json({ error: "Email already exists" });
        }

        next();
    } catch (error) {
        console.error("Error reading database:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

module.exports = uniqueEmail;
