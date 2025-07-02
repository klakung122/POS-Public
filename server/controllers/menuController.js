import db from '../db.js';

export const createMenu = async (req, res) => {
    const { name, description, price, category_id, choice_groups } = req.body;
    const image = req.file?.filename || null;

    if (!name || price == null || !category_id) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO menus (name, description, price, category_id, image_url) VALUES (?, ?, ?, ?, ?)',
            [name, description || '', price, category_id, image]
        );

        const menuId = result.insertId;

        const parsedGroups = JSON.parse(choice_groups || '[]');

        for (const group of parsedGroups) {
            if (group.id) {
                await db.query(
                    'INSERT INTO menu_choice_groups (menu_id, choice_group_id) VALUES (?, ?)',
                    [menuId, group.id]
                );
            }
        }

        res.status(201).json({ message: 'เพิ่มเมนูสำเร็จ', id: menuId });
    } catch (err) {
        console.error('❌ เพิ่มเมนูล้มเหลว:', err);
        res.status(500).json({ error: 'Database error', detail: err.message });
    }
};