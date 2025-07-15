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