import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

export const getTablesByArea = async (req, res) => {
    const { area_id } = req.query;

    try {
        const [rows] = await db.query('SELECT * FROM tables WHERE area_id = ?', [area_id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'ไม่สามารถดึงโต๊ะได้' });
    }
};

export const openTable = async (req, res) => {
    const { table_id, customer_count } = req.body;
    const token = uuidv4();

    // หารอบใหม่
    const [rows] = await db.query(
        'SELECT MAX(round_number) as max_round FROM orders WHERE table_id=?',
        [table_id]
    );
    const round_number = (rows[0].max_round || 0) + 1;

    // แปลงเป็นเวลาไทย
    const openedAt = dayjs().tz('Asia/Bangkok').format('YYYY-MM-DD HH:mm:ss');

    await db.query(
        'UPDATE tables SET status = 1, customer_count = ?, opened_at = ?, order_token = ?, current_round = ? WHERE id = ?',
        [customer_count, openedAt, token, round_number, table_id]
    );

    res.json({
        message: 'เปิดโต๊ะสำเร็จ',
        order_url: `http://localhost:5173/order/${token}`
    });
};

export const closeTable = async (req, res) => {
    const { table_id } = req.body;

    try {
        // 1. ดึง current_round ก่อน
        const [rows] = await db.query('SELECT current_round FROM tables WHERE id=?', [table_id]);
        const currentRound = rows[0]?.current_round;

        // 2. ถ้ามี current_round, cancel orders รอบนั้นที่ยัง pending
        if (currentRound) {
            await db.query(
                'UPDATE orders SET status="cancelled" WHERE table_id=? AND round_number=? AND status="pending"',
                [table_id, currentRound]
            );
        }

        // 3. เคลียร์ค่าในตารางโต๊ะ
        await db.query(
            `UPDATE tables 
             SET status = 0, 
                 current_round = NULL, 
                 customer_count = 0, 
                 opened_at = NULL, 
                 order_token = NULL 
             WHERE id = ?`,
            [table_id]
        );
        res.json({ message: 'ปิดโต๊ะเรียบร้อยแล้ว' });
    } catch (err) {
        res.status(500).json({ error: 'ไม่สามารถปิดโต๊ะได้' });
    }
};


export const getTableByToken = async (req, res) => {
    const { token } = req.query;

    try {
        const [rows] = await db.query(
            'SELECT * FROM tables WHERE order_token = ? AND status = 1',
            [token]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'ไม่พบโต๊ะหรือโต๊ะถูกปิดแล้ว' });
        }

        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลโต๊ะได้' });
    }
};