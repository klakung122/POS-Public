import db from '../db.js'; // สมมติ export default pool/connection

export async function generateBill(req, res) {
    const { table_id, user_id, username, user_name } = req.body;
    const conn = await db.getConnection();

    try {
        const [orders] = await conn.query(
            "SELECT * FROM orders WHERE table_id = ? AND status = 'completed' AND billed = 0",
            [table_id]
        );
        if (orders.length === 0)
            return res.json({ success: false, message: 'ไม่มี order ที่ออกบิลได้' });

        const [tableRows] = await conn.query(`
    SELECT t.*, a.name as area_name
    FROM tables t
    LEFT JOIN areas a ON t.area_id = a.id
    WHERE t.id = ?
`, [table_id]);
        const table = tableRows[0];

        const [billResult] = await conn.query(`
  INSERT INTO bill_headers
    (user_id, username, user_name, table_id, table_name, area_name, total_price, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', NOW())
`, [
            user_id || null,
            username || 'system',
            user_name || 'System',
            table_id,
            table?.table_name || '',
            table?.area_name || '',
            orders.reduce((sum, o) => sum + Number(o.total_price), 0)
        ]);
        const billId = billResult.insertId;

        for (const order of orders) {
            const [items] = await conn.query(
                'SELECT * FROM order_items WHERE order_id = ?',
                [order.id]
            );
            for (const item of items) {
                const [billItemResult] = await conn.query(
                    'INSERT INTO bill_items (bill_id, menu_id, menu_name, quantity, total_price, note) VALUES (?, ?, ?, ?, ?, ?)',
                    [billId, item.menu_id, item.menu_name, item.quantity, item.total_price, item.note]
                );
                const billItemId = billItemResult.insertId;

                const [choices] = await conn.query(
                    'SELECT * FROM order_item_choices WHERE order_item_id = ?',
                    [item.id]
                );
                for (const choice of choices) {
                    await conn.query(
                        'INSERT INTO bill_item_choices (bill_item_id, choice_id, choice_label) VALUES (?, ?, ?)',
                        [billItemId, choice.choice_id, choice.choice_label]
                    );
                }
            }
            await conn.query('UPDATE orders SET billed = 1 WHERE id = ?', [order.id]);
        }

        res.json({ success: true, bill_id: billId });

    } catch (err) {
        console.error(err);
        res.json({ success: false, message: 'server error' });
    } finally {
        conn.release();
    }
}