import express from 'express';
import db from '../db.js'; // ✅ เพิ่มตรงนี้
import { createCategory } from '../controllers/categoryController.js';

const router = express.Router();

router.post('/', createCategory);

router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM menu_categories ORDER BY sort_order ASC');
        res.json(rows);
    } catch (err) {
        console.error('❌ GET categories error:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

export default router;