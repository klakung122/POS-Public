import db from '../db.js';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

export const createNotification = async (req, res) => {
    try {
        const { table_id, table_name, area, note } = req.body;
        if (!table_id || !table_name || !area || !note) {
            return res.status(400).json({ error: "ข้อมูลไม่ครบ" });
        }
        // เวลาไทย
        const nowInThailand = dayjs().tz('Asia/Bangkok').format('YYYY-MM-DD HH:mm:ss');
        const [result] = await db.query(
            `INSERT INTO notification (table_id, table_name, area, note, created_at) 
       VALUES (?, ?, ?, ?, ?)`,
            [table_id, table_name, area, note, nowInThailand]
        );
        const io = req.app.get('io');
        io.emit('notification:new');
        io.emit('notification:changed');
        res.status(201).json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: "เกิดข้อผิดพลาด", detail: err.message });
    }
};

export const getNotifications = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM notification ORDER BY created_at DESC"
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "ไม่สามารถโหลดแจ้งเตือนได้" });
    }
};

export const getNotificationStat = async (req, res) => {
    try {
        // นับแต่ละ note ที่ใช้งาน
        const [rows] = await db.query(`
      SELECT note, COUNT(*) as count
      FROM notification
      GROUP BY note
    `);

        // แปลงเป็น object
        const stat = {};
        rows.forEach(r => {
            stat[r.note] = r.count;
        });

        res.json(stat);
    } catch (err) {
        res.status(500).json({ error: "ไม่สามารถโหลด stat ได้" });
    }
};

export const deleteNotification = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM notification WHERE id = ?', [id]);
        res.json({ success: true });
        const io = req.app.get('io');
        io.emit('notification:changed');
    } catch (err) {
        res.status(500).json({ error: "ลบแจ้งเตือนไม่สำเร็จ" });
    }
};