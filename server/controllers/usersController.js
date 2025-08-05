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
    try {
        await db.query('DELETE FROM users WHERE id=?', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'ลบพนักงานไม่สำเร็จ', detail: err.message });
    }
};