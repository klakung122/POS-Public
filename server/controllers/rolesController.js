import db from "../db.js";

export const getRoles = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT r.*, 
                COUNT(u.id) AS count
            FROM roles r
            LEFT JOIN users u ON r.id = u.role_id
            GROUP BY r.id
            ORDER BY r.id
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'เกิดข้อผิดพลาด', detail: err.message });
    }
};

export const addRole = async (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'กรุณาระบุชื่อตำแหน่ง' });
    try {
        await db.query('INSERT INTO roles (name) VALUES (?)', [name]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'เพิ่มตำแหน่งไม่สำเร็จ', detail: err.message });
    }
};

export const deleteRole = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM roles WHERE id=?', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'ลบตำแหน่งไม่สำเร็จ', detail: err.message });
    }
};

export const editRole = async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'กรุณาระบุชื่อตำแหน่ง' });
    await db.query('UPDATE roles SET name=? WHERE id=?', [name, id]);
    res.json({ success: true });
};
