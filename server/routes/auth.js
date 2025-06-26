import express from 'express';
import db from '../db.js';

const router = express.Router();

router.post('/login', (req, res) => {
    const { username, password } = req.body;

    const sql = `
        SELECT users.username, users.name, roles.name AS role
        FROM users
        LEFT JOIN roles ON users.role_id = roles.id
        WHERE users.username = ? AND users.password = ?
        `;
    db.query(sql, [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: 'Server error' });

        if (results.length > 0) {
            res.status(200).json({ message: 'Login success', user: results[0] });
        } else {
            res.status(401).json({ message: 'Invalid username or password' });
        }
    });
});

export default router;