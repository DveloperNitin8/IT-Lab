const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection instance
let db;

// Initialize SQLite Database
async function initDB() {
    try {
        db = await open({
            filename: './database.sqlite',
            driver: sqlite3.Database
        });

        // Create Contacts Table if it doesn't exist
        await db.exec(`
            CREATE TABLE IF NOT EXISTS contacts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT,
                message TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Connected to SQLite Database: database.sqlite');
    } catch (error) {
        console.error('❌ SQLite Connection Error:', error);
    }
}

initDB();

// API Routes
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        // Simple validation
        if (!name || !email || !message) {
            return res.status(400).json({ success: false, error: 'Please provide name, email, and message.' });
        }

        // Email format validation
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
             return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
        }

        // Insert into Database
        const stmt = await db.prepare(
            'INSERT INTO contacts (name, email, phone, message) VALUES (?, ?, ?, ?)'
        );
        await stmt.run(name, email, phone, message);
        await stmt.finalize();

        res.status(201).json({ success: true, message: 'Your message has been sent successfully!' });

    } catch (error) {
        console.error('Submission Error:', error);
        res.status(500).json({ success: false, error: 'Failed to send message. Please try again later.' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
