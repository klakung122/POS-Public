import db from '../db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const createMenu = async (req, res) => {
    const { name, description, price, category_id, choice_groups } = req.body;
    const image = req.file?.filename || null;
    const translations = req.body.translations ? JSON.parse(req.body.translations) : null;

    if (!name || price == null || !category_id) {
        return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบ' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO menus (name, description, price, category_id, image_url) VALUES (?, ?, ?, ?, ?)',
            [name, description || '', price, category_id, image]
        );

        const menuId = result.insertId;

        if (translations && typeof translations === 'object') {
            for (const [lang, { name: transName, description: transDesc }] of Object.entries(translations)) {
                await db.query(
                    `INSERT INTO menu_translations (menu_id, lang_code, name, description) VALUES (?, ?, ?, ?)`,
                    [menuId, lang, transName || '', transDesc || '']
                );
            }
        }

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

export const getMenuBuffets = async (req, res) => {
    const { id } = req.params;
    const [rows] = await db.query(
        `SELECT buffet_id, is_buffet_included 
         FROM buffet_menu_items 
         WHERE menu_id = ?`,
        [id] // ใช้ id ที่ได้จาก url param จริง
    );
    res.json(rows);
};

export const getMenuStats = async (req, res) => {
    try {
        const [[{ total }]] = await db.query(
            'SELECT COUNT(*) as total FROM menus WHERE is_active = 0'
        );
        res.json({ total });
    } catch (err) {
        res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลเมนูได้' });
    }
};

export const getMenuChoices = async (req, res) => {
    const menuId = req.params.id;

    try {
        const [rows] = await db.query(`
            SELECT 
                cg.id AS group_id,
                cg.name AS group_name,
                c.id AS choice_id,
                c.label AS choice_label
            FROM menu_choice_groups mcg
            JOIN choice_groups cg ON mcg.choice_group_id = cg.id
            JOIN choices c ON c.group_id = cg.id
            WHERE mcg.menu_id = ?
        `, [menuId]);

        // จัดกลุ่มแบบ nested
        const grouped = [];
        for (const row of rows) {
            let group = grouped.find(g => g.id === row.group_id);
            if (!group) {
                group = {
                    id: row.group_id,
                    label: row.group_name,
                    choices: []
                };
                grouped.push(group);
            }
            group.choices.push({
                id: row.choice_id,
                label: row.choice_label
            });
        }

        res.json(grouped);
    } catch (err) {
        console.error('❌ โหลด choice groups ของเมนูล้มเหลว:', err);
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

export const getMenuWithTranslations = async (req, res) => {
    const menuId = req.params.id;
    try {
        // 1. ข้อมูลหลักเมนู
        const [[menu]] = await db.query(
            'SELECT * FROM menus WHERE id = ?', [menuId]
        );
        if (!menu) return res.status(404).json({ error: 'ไม่พบเมนู' });

        // 2. translations
        const [transRows] = await db.query(
            'SELECT lang_code, name, description FROM menu_translations WHERE menu_id = ?',
            [menuId]
        );
        const translations = {};
        for (const row of transRows) {
            translations[row.lang_code] = {
                name: row.name || '',
                description: row.description || ''
            };
        }

        // 3. ส่งออก
        res.json({
            id: menu.id,
            name: menu.name,
            description: menu.description,
            price: menu.price,
            category_id: menu.category_id,
            image_url: menu.image_url,
            translations // <-- multi-language
            // เพิ่ม field อื่นๆ ได้
        });
    } catch (err) {
        console.error('❌ GET menu error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const getMenusByCustomer = async (req, res) => {
    try {
        const lang = req.query.lang || 'th'; // default 'th'
        const [rows] = await db.query(`
      SELECT 
        m.id,
        COALESCE(t.name, m.name) AS name,
        COALESCE(t.description, m.description) AS description,
        m.price,
        m.image_url,
        m.is_active,
        m.category_id,
        c.name AS category_name,
        c.sort_order
      FROM menus m
      JOIN menu_categories c ON m.category_id = c.id
      LEFT JOIN menu_translations t
        ON m.id = t.menu_id AND t.lang_code = ?
      WHERE m.is_active = 1
      ORDER BY m.id DESC
    `, [lang]);
        res.json(rows);
    } catch (err) {
        console.error('❌ ดึงเมนูล้มเหลว:', err);
        res.status(500).json({ error: 'Database error', detail: err.message });
    }
};

export const toggleMenuStatus = async (req, res) => {
    const { id } = req.params;
    const isActiveNum = Number(req.body.is_active);

    if (![0, 1].includes(isActiveNum)) {
        return res.status(400).json({ error: 'ค่าของ is_active ต้องเป็น 0 หรือ 1' });
    }

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        const [result] = await conn.query(
            'UPDATE menus SET is_active = ? WHERE id = ?',
            [isActiveNum, id]
        );

        if (result.affectedRows === 0) {
            await conn.rollback();
            return res.status(404).json({ error: 'ไม่พบเมนูนี้' });
        }

        await conn.commit();

        const io = req.app.get('io');
        io.emit('menus:changed', { id: Number(id), is_active: isActiveNum });

        res.json({ message: 'อัปเดตสถานะเรียบร้อย', id: Number(id), is_active: isActiveNum });
    } catch (err) {
        await conn.rollback();
        console.error('❌ toggle is_active ล้มเหลว:', err);
        res.status(500).json({ error: 'Database error', detail: err.message });
    } finally {
        conn.release();
    }
};

export const updateMenu = async (req, res) => {
    const { id } = req.params;
    const { name, description, price, category_id, choice_groups, translations } = req.body;
    const image = req.file?.filename;

    if (!name || price == null || !category_id) {
        return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบ' });
    }

    // แปลง translations ให้เป็น object ถ้ามาจาก FormData
    let parsedTranslations = {};
    if (typeof translations === "string") {
        try {
            parsedTranslations = JSON.parse(translations);
        } catch {
            parsedTranslations = {};
        }
    } else if (typeof translations === "object" && translations !== null) {
        parsedTranslations = translations;
    }

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // 1. อัปเดต menu หลัก
        if (image) {
            await conn.query(
                'UPDATE menus SET name=?, description=?, price=?, category_id=?, image_url=? WHERE id=?',
                [name, description || '', price, category_id, image, id]
            );
        } else {
            await conn.query(
                'UPDATE menus SET name=?, description=?, price=?, category_id=? WHERE id=?',
                [name, description || '', price, category_id, id]
            );
        }

        // 2. อัปเดต translations (ลบของเก่าทิ้ง เพิ่มใหม่)
        await conn.query('DELETE FROM menu_translations WHERE menu_id=?', [id]);
        for (const [lang, obj] of Object.entries(parsedTranslations)) {
            if (obj.name || obj.description) {
                await conn.query(
                    'INSERT INTO menu_translations (menu_id, lang_code, name, description) VALUES (?, ?, ?, ?)',
                    [id, lang, obj.name || '', obj.description || '']
                );
            }
        }

        // 3. อัปเดต choice groups
        await conn.query('DELETE FROM menu_choice_groups WHERE menu_id = ?', [id]);
        const parsedGroups = JSON.parse(choice_groups || '[]');
        for (const group of parsedGroups) {
            if (group.id) {
                await conn.query(
                    'INSERT INTO menu_choice_groups (menu_id, choice_group_id) VALUES (?, ?)',
                    [id, group.id]
                );
            }
        }

        await conn.commit();
        res.json({ message: 'อัปเดตเมนูสำเร็จ', id });
    } catch (err) {
        await conn.rollback();
        console.error('❌ อัปเดตเมนูล้มเหลว:', err);
        res.status(500).json({ error: 'Database error', detail: err.message });
    } finally {
        conn.release();
    }
};

export const deleteMenu = async (req, res) => {
    const { id } = req.params;

    try {
        const [[menu]] = await db.query('SELECT image_url FROM menus WHERE id = ?', [id]);

        if (!menu) {
            return res.status(404).json({ error: 'ไม่พบเมนูนี้' });
        }

        // ลบไฟล์ถ้ามีและไม่ใช่ noimage
        if (menu.image_url && menu.image_url !== 'noimage.jpeg') {
            const filePath = path.join(__dirname, '..', 'uploads', menu.image_url);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        // ลบความสัมพันธ์ก่อน (ถ้ามี)
        await db.query('DELETE FROM menu_choice_groups WHERE menu_id = ?', [id]);

        // ลบเมนู
        await db.query('DELETE FROM menus WHERE id = ?', [id]);

        res.json({ message: 'ลบเมนูเรียบร้อย', id });
    } catch (err) {
        console.error('❌ ลบเมนูล้มเหลว:', err);
        res.status(500).json({ error: 'Database error', detail: err.message });
    }
};