import bcrypt from 'bcrypt';
import express from 'express';
import db from '../db.js';

const router = express.Router();

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // 1. ดึง user ที่ตรง username ก่อน
        const sql = `
            SELECT users.id, users.username, users.name, users.password, roles.name AS role
            FROM users
            LEFT JOIN roles ON users.role_id = roles.id
            WHERE users.username = ?
        `;
        const [results] = await db.query(sql, [username]);

        if (results.length === 0) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const user = results[0];
        // 2. เปรียบเทียบ password
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        // ห้ามส่ง hash กลับไป!
        delete user.password;

        res.status(200).json({ message: 'Login success', user });
    } catch (err) {
        console.error('❌ Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;