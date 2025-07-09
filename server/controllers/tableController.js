import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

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

    try {
        await db.query(
            'UPDATE tables SET status = 1, customer_count = ?, opened_at = NOW(), order_token = ? WHERE id = ?',
            [customer_count, token, table_id]
        );

        res.json({
            message: 'เปิดโต๊ะสำเร็จ',
            order_url: `http://localhost:5173/order/${token}`
        });
    } catch (err) {
        res.status(500).json({ error: 'ไม่สามารถเปิดโต๊ะได้' });
    }
};

export const closeTable = async (req, res) => {
    const { table_id } = req.body;

    try {
        await db.query(
            'UPDATE tables SET status = 0, customer_count = 0, opened_at = NULL, order_token = NULL WHERE id = ?',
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