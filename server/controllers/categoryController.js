import db from '../db.js';

export const createCategory = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Missing category name' });
        }

        const [result] = await db.query(
            'INSERT INTO menu_categories (name) VALUES (?)',
            [name]
        );

        return res.status(201).json({ message: 'Category created', id: result.insertId });
    } catch (err) {
        console.error('❌ Error creating category:', err);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getAllCategories = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM menu_categories ORDER BY sort_order ASC');
        res.json(rows);
    } catch (err) {
        console.error('❌ GET categories error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const deleteCategory = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM menu_categories WHERE id = ?', [id]);
        res.status(200).json({ message: 'Category deleted' });
    } catch (err) {
        console.error('❌ DELETE category error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;

    try {
        await db.query('UPDATE menu_categories SET name = ? WHERE id = ?', [name, id]);
        res.json({ message: 'Category updated' });
    } catch (err) {
        console.error('❌ Update error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const updateSortOrder = async (req, res) => {
    const { order } = req.body;

    if (!Array.isArray(order)) {
        return res.status(400).json({ error: 'Invalid order format' });
    }

    const conn = await db.getConnection();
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
};