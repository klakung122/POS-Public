import express from 'express';
import db from '../db.js';

const router = express.Router();

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const sql = `
      SELECT users.username, users.name, roles.name AS role
      FROM users
      LEFT JOIN roles ON users.role_id = roles.id
      WHERE users.username = ? AND users.password = ?
    `;

        const [results] = await db.query(sql, [username, password]);

        if (results.length > 0) {
            res.status(200).json({ message: 'Login success', user: results[0] });
        } else {
            res.status(401).json({ message: 'Invalid username or password' });
        }

    } catch (err) {
        console.error('❌ Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;