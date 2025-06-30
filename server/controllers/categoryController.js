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