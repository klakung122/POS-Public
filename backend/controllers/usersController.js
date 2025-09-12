import bcrypt from 'bcrypt';
import db from "../db.js";

const SALT_ROUNDS = 10;

export const getUsers = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT u.*, r.name as role_name
            FROM users u
            LEFT JOIN roles r ON u.role_id = r.id
            ORDER BY u.id
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด', detail: err.message });
    }
};

export const addUser = async (req, res) => {
    const { name, username, password, role_id } = req.body;
    if (!name || !username || !password || !role_id)
        return res.status(400).json({ error: 'ข้อมูลไม่ครบ' });

    try {
        const hash = await bcrypt.hash(password, SALT_ROUNDS);
        await db.query(
            'INSERT INTO users (name, username, password, role_id) VALUES (?, ?, ?, ?)',
            [name, username, hash, role_id]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'เพิ่มพนักงานไม่สำเร็จ', detail: err.message });
    }
};

export const editUser = async (req, res) => {
    const { id } = req.params;
    const { name, username, password, role_id } = req.body;
    if (!name || !username || !role_id)
        return res.status(400).json({ error: 'ข้อมูลไม่ครบ' });

    try {
        if (password) {
            const hash = await bcrypt.hash(password, SALT_ROUNDS);
            await db.query(
                'UPDATE users SET name=?, username=?, password=?, role_id=? WHERE id=?',
                [name, username, hash, role_id, id]
            );
        } else {
            await db.query(
                'UPDATE users SET name=?, username=?, role_id=? WHERE id=?',
                [name, username, role_id, id]
            );
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'แก้ไขพนักงานไม่สำเร็จ', detail: err.message });
    }
};

export const deleteUser = async (req, res) => {
    const { id } = req.params;
    // 1. ดึง user นี้ก่อน
    const [[user]] = await db.query('SELECT * FROM users WHERE id=?', [id]);
    if (!user) return res.status(404).json({ error: 'ไม่พบผู้ใช้' });

    if (user.role_id) {
        // 2. ถ้า user นี้เป็น admin ให้เช็คจำนวน admin ทั้งระบบ
        const [[{ count }]] = await db.query(
            `SELECT COUNT(*) as count FROM users WHERE role_id = (
                SELECT id FROM roles WHERE name='admin'
            )`
        );
        if (user.role_id === (await db.query("SELECT id FROM roles WHERE name='admin'"))[0][0].id && count <= 1) {
            return res.status(400).json({ error: 'ต้องมี admin อย่างน้อย 1 คน' });
        }
    }

    await db.query('DELETE FROM users WHERE id=?', [id]);
    res.json({ success: true });
};