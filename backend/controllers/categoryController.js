import db from '../db.js';

export const createCategory = async (req, res) => {
    try {
        const { name, translations } = req.body; // translations: [{ lang_code, name }]

        if (!name) {
            return res.status(400).json({ error: 'Missing category name' });
        }

        // 1. Insert หมวดหมู่หลัก (ภาษาไทย)
        const [result] = await db.query(
            'INSERT INTO menu_categories (name) VALUES (?)',
            [name]
        );
        const categoryId = result.insertId;

        // 2. Insert translations ถ้ามี
        if (Array.isArray(translations)) {
            for (const t of translations) {
                // name = คำแปล, lang_code = ภาษา (เช่น 'en')
                if (t.name && t.lang_code) {
                    await db.query(
                        `INSERT INTO menu_category_translations (category_id, lang_code, name)
                         VALUES (?, ?, ?)`,
                        [categoryId, t.lang_code, t.name]
                    );
                }
            }
        }

        return res.status(201).json({ message: 'Category created', id: categoryId });
    } catch (err) {
        console.error('❌ Error creating category:', err);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getAllCategories = async (req, res) => {
    const lang = req.query.lang || 'th'; // default th
    try {
        const [rows] = await db.query(`
      SELECT c.id, COALESCE(t.name, c.name) AS name
      FROM menu_categories c
      LEFT JOIN menu_category_translations t
        ON c.id = t.category_id AND t.lang_code = ?
      ORDER BY c.sort_order ASC
    `, [lang]);
        res.json(rows);
    } catch (err) {
        console.error('❌ GET categories error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const deleteCategory = async (req, res) => {
    const { id } = req.params;

    try {
        // ตรวจสอบก่อนว่ามีเมนูใน category นี้มั้ย
        const [menus] = await db.query('SELECT COUNT(*) AS count FROM menus WHERE category_id = ?', [id]);

        if (menus[0].count > 0) {
            return res.status(400).json({ error: 'ไม่สามารถลบหมวดหมู่ที่ยังมีเมนูอยู่ได้' });
        }

        // ถ้าไม่มีเมนู ค่อยลบ
        const [result] = await db.query('DELETE FROM menu_categories WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'ไม่พบหมวดหมู่' });
        }

        res.json({ message: 'ลบหมวดหมู่เรียบร้อย' });
    } catch (err) {
        console.error('❌ ลบหมวดหมู่ล้มเหลว:', err);
        res.status(500).json({ error: 'Database error', detail: err.message });
    }
};

export const updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name, translations } = req.body; // translations: [{ lang_code, name }]

    const conn = await db.getConnection(); // กรณีอยากใช้ transaction (optional)
    try {
        await conn.beginTransaction();

        // 1. อัปเดตชื่อไทย
        await conn.query('UPDATE menu_categories SET name = ? WHERE id = ?', [name, id]);

        // 2. วนอัปเดต translations
        if (Array.isArray(translations)) {
            for (const t of translations) {
                if (t.name && t.lang_code) {
                    // ลอง update ถ้าไม่มีแถวนี้อยู่ insert ใหม่
                    const [rows] = await conn.query(
                        `UPDATE menu_category_translations SET name = ? WHERE category_id = ? AND lang_code = ?`,
                        [t.name, id, t.lang_code]
                    );
                    if (rows.affectedRows === 0) {
                        // ถ้ายังไม่มี translation ให้ insert
                        await conn.query(
                            `INSERT INTO menu_category_translations (category_id, lang_code, name)
                             VALUES (?, ?, ?)`,
                            [id, t.lang_code, t.name]
                        );
                    }
                }
            }
        }

        await conn.commit();
        res.json({ message: 'Category updated' });
    } catch (err) {
        if (conn) await conn.rollback();
        console.error('❌ Update error:', err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (conn) conn.release();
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

export const getCategoryWithTranslations = async (req, res) => {
    const { id } = req.params;
    try {
        // 1. category หลัก
        const [[cat]] = await db.query(
            'SELECT * FROM menu_categories WHERE id = ?',
            [id]
        );
        if (!cat) return res.status(404).json({ error: 'ไม่พบหมวดหมู่' });

        // 2. translations
        const [rows] = await db.query(
            'SELECT lang_code, name FROM menu_category_translations WHERE category_id = ?',
            [id]
        );
        const translations = {};
        for (const row of rows) {
            translations[row.lang_code] = row.name;
        }

        // 3. รวม
        res.json({
            id: cat.id,
            name: cat.name,
            sort_order: cat.sort_order,
            status: cat.status,
            // เพิ่ม field อื่นถ้ามี
            translations
        });
    } catch (err) {
        console.error('❌ GET category error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};