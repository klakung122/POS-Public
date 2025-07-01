import express from 'express';
import db from '../db.js';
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

router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM menu_categories WHERE id = ?', [id]);
        res.status(200).json({ message: 'Category deleted' });
    } catch (err) {
        console.error('❌ DELETE category error:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

router.put('/sort', async (req, res) => {
    const { order } = req.body;

    if (!Array.isArray(order)) {
        return res.status(400).json({ error: 'Invalid order format' });
    }

    const conn = await db.getConnection(); // ป้องกัน multiple query
    try {
        await conn.beginTransaction();

        for (let i = 0; i < order.length; i++) {
            await conn.query('UPDATE menu_categories SET sort_order = ? WHERE id = ?', [i, order[i]]);
        }

        await conn.commit();
        res.json({ message: 'Sort order updated' });
    } catch (err) {
        await conn.rollback();
        console.error('❌ Sort update error:', err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        conn.release();
    }
});

router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;

    try {
        await db.query('UPDATE menu_categories SET name = ? WHERE id = ?', [name, id]);
        res.json({ message: 'Category updated' });
    } catch (err) {
        console.error('❌ Update error:', err);
        res.status(500).json({ error: 'Database error' });
    }
});



export default router;