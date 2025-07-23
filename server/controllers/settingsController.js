import db from '../db.js';

export const getBuffetStatus = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT status FROM settings WHERE name = 'is_buffet_enabled' LIMIT 1"
        );
        if (rows.length === 0) {
            return res.json({ status: 0 }); // default ปิด
        }
        res.json({ status: rows[0].status });
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
};

export const updateBuffetStatus = async (req, res) => {
    const { status } = req.body;
    if (typeof status !== "number") return res.status(400).json({ error: "Bad request" });
    try {
        // ถ้ามี row แล้วให้ update ถ้ายังไม่มี insert ใหม่ (กันโดนลบ)
        await db.query(
            `INSERT INTO settings (name, status) VALUES ('is_buffet_enabled', ?)
      ON DUPLICATE KEY UPDATE status = ?`,
            [status, status]
        );
        res.json({ success: true, status });
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
};