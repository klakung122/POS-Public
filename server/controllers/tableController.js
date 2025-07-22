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
    try {
        const { table_id, customer_count, user_id, username, user_name } = req.body;
        const token = uuidv4();

        const [rows] = await db.query(
            'SELECT MAX(round_number) as max_round FROM orders WHERE table_id=?',
            [table_id]
        );
        const round_number = (rows[0].max_round || 0) + 1;

        // เวลาไทย
        const openedAt = dayjs().tz('Asia/Bangkok');
        const openedAtStr = openedAt.format('YYYY-MM-DD HH:mm:ss');
        const todayStr = openedAt.format('YYYY-MM-DD');

        // ดึงข้อมูลโต๊ะและโซน
        const [tableRows] = await db.query(
            `SELECT t.*, a.name as area_name FROM tables t
            LEFT JOIN areas a ON t.area_id = a.id
            WHERE t.id = ?`,
            [table_id]
        );
        const table = tableRows[0];

        // ดึงจำนวนบิลของวันนี้
        const [billTodayRows] = await db.query(
            `SELECT COUNT(*) as bill_count
            FROM bill_headers
            WHERE DATE(created_at) = ?`,
            [todayStr]
        );
        const billCountToday = billTodayRows[0].bill_count + 1;

        // อัปเดตสถานะโต๊ะ
        await db.query(
            'UPDATE tables SET status = 1, customer_count = ?, opened_at = ?, order_token = ?, current_round = ? WHERE id = ?',
            [customer_count, openedAtStr, token, round_number, table_id]
        );

        // format bill_name (ตามที่ถาม ถ้าเอา BLL16/07/24 01)
        const billName = `BLL${openedAt.format('DDMMYY')}${billCountToday.toString().padStart(2, '0')}`;
        // ถ้าอยากได้ BLL16072401 ก็ใช้ .format('DDMMYY') ได้เหมือนเดิม

        // เช็คบิลค้าง
        const [pendingBills] = await db.query(
            "SELECT id FROM bill_headers WHERE table_id = ? AND status = 'pending'",
            [table_id]
        );

        let bill_id;
        if (pendingBills.length > 0) {
            bill_id = pendingBills[0].id;
        } else {
            // ต้องใส่ user_name ด้วย!
            const [billHeaderResult] = await db.query(
                `INSERT INTO bill_headers
                (bill_name, table_id, table_name, area_name, user_id, username, user_name, total_price, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 0.00, 'pending', ?)`,
                [
                    billName,
                    table_id,
                    table.table_name,
                    table.area_name,
                    user_id,
                    username,
                    user_name,
                    openedAtStr
                ]
            );
            bill_id = billHeaderResult.insertId;
        }

        res.json({
            message: 'เปิดโต๊ะสำเร็จ',
            order_url: `http://localhost:5173/order/${token}`,
            bill_id,
            bill_name: billName
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเปิดโต๊ะ' });
    }
};


export const closeTable = async (req, res) => {
    const { table_id, force } = req.body;

    try {
        const [rows] = await db.query('SELECT current_round FROM tables WHERE id=?', [table_id]);
        const currentRound = rows[0]?.current_round;

        if (!currentRound) {
            return res.status(400).json({ error: 'ไม่พบรอบปัจจุบันของโต๊ะนี้' });
        }

        // นับจำนวนออเดอร์ที่ยัง pending
        const [pendingOrders] = await db.query(
            'SELECT COUNT(*) as count FROM orders WHERE table_id=? AND round_number=? AND status="pending"',
            [table_id, currentRound]
        );

        const pendingCount = pendingOrders[0].count;

        // 🛑 ถ้ายังมี pending และไม่ได้สั่ง force หยุดก่อน
        if (pendingCount > 0 && !force) {
            return res.status(200).json({ hasPending: true, pendingCount });
        }

        // ✅ ถ้ามี force หรือไม่มี pending → cancel pending orders ได้เลย
        await db.query(
            'UPDATE orders SET status="cancelled" WHERE table_id=? AND round_number=? AND status="pending"',
            [table_id, currentRound]
        );

        const closeAt = dayjs().tz('Asia/Bangkok').format('YYYY-MM-DD HH:mm:ss');

        await db.query(
            `UPDATE bill_headers
                SET status = 'completed',
                    close_at = ?
             WHERE table_id = ? AND status = 'pending'`,
            [closeAt, table_id]
        );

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