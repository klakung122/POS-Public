import db from '../db.js'; // สมมติ export default pool/connection

export async function getBillById(req, res) {
    const { bill_id } = req.params;
    try {
        const [headerRows] = await db.query(
            'SELECT * FROM bill_headers WHERE id = ?', [bill_id]
        );
        if (!headerRows.length)
            return res.status(404).json({ message: 'ไม่พบใบแจ้งหนี้นี้' });

        const header = headerRows[0];
        const [items] = await db.query(
            'SELECT * FROM bill_items WHERE bill_id = ?', [bill_id]
        );
        // ดึง choices ของแต่ละรายการ
        const itemsWithChoices = await Promise.all(
            items.map(async item => {
                const [choices] = await db.query(
                    'SELECT * FROM bill_item_choices WHERE bill_item_id = ?', [item.id]
                );
                return { ...item, choices };
            })
        );

        res.json({
            ...header,
            items: itemsWithChoices,
        });
    } catch (err) {
        res.status(500).json({ message: 'server error' });
    }
}

export async function getPendingBillIdByTableId(req, res) {
    const { table_id } = req.params;
    try {
        const [rows] = await db.query(
            "SELECT id FROM bill_headers WHERE table_id = ? AND status = 'pending' ORDER BY id DESC LIMIT 1",
            [table_id]
        );
        if (!rows.length)
            return res.status(404).json({ message: 'ไม่พบบิลของโต๊ะนี้' });
        res.json({ bill_id: rows[0].id });
    } catch (err) {
        res.status(500).json({ message: 'server error' });
    }
}

// controllers/billsController.js
export const getBills = async (req, res) => {
    try {
        const { status, date } = req.query; // รับ status, date จาก query param
        let sql = `
            SELECT 
                b.id,
                b.bill_name,
                b.table_name,
                b.area_name,
                b.total_price,
                b.status,
                b.created_at,
                b.close_at,
                DATE_FORMAT(b.close_at, '%H:%i') AS close_time
            FROM bill_headers b
            WHERE 1=1
        `;
        const params = [];
        if (status) {
            sql += ' AND b.status = ?';
            params.push(status);
        }
        // เพิ่ม filter วันที่ถ้าต้องการ
        if (date && date.length === 6) {
            // date: "160725" (ddmmyy) → filter จาก bill_name เช่น "BLL16072503"
            sql += ' AND SUBSTRING(b.bill_name, 4, 6) = ?';
            params.push(date);
        }
        sql += ' ORDER BY b.id DESC';

        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error('❌ GET bills error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};