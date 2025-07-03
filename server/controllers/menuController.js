import db from '../db.js';

export const createMenu = async (req, res) => {
    const { name, description, price, category_id, choice_groups } = req.body;
    const image = req.file?.filename || null;

    if (!name || price == null || !category_id) {
        return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบ' });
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

export const getMenus = async (req, res) => {
    try {
        const [rows] = await db.query(`
      SELECT 
        m.id,
        m.name,
        m.description,
        m.price,
        m.image_url,
        m.is_active,
        m.category_id,
        c.name AS category_name,
        c.sort_order
      FROM menus m
      JOIN menu_categories c ON m.category_id = c.id
      ORDER BY m.id DESC
    `);

        res.json(rows);
    } catch (err) {
        console.error('❌ ดึงเมนูล้มเหลว:', err);
        res.status(500).json({ error: 'Database error', detail: err.message });
    }
};

export const toggleMenuStatus = async (req, res) => {
    const { id } = req.params;
    const { is_active } = req.body;

    // ตรวจสอบว่า is_active เป็น 0 หรือ 1 เท่านั้น
    if (is_active !== 0 && is_active !== 1) {
        return res.status(400).json({ error: 'ค่าของ is_active ต้องเป็น 0 หรือ 1' });
    }

    try {
        const [result] = await db.query(
            'UPDATE menus SET is_active = ? WHERE id = ?',
            [is_active, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'ไม่พบเมนูนี้' });
        }

        res.json({ message: 'อัปเดตสถานะเรียบร้อย', id, is_active });
    } catch (err) {
        console.error('❌ toggle is_active ล้มเหลว:', err);
        res.status(500).json({ error: 'Database error', detail: err.message });
    }
};