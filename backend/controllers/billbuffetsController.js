import db from '../db.js';

export const getBillBuffetsByTableId = async (req, res) => {
    const { table_id } = req.query;
    const [billHeaderRows] = await db.query(
        `SELECT id FROM bill_headers WHERE table_id = ? AND status = 'pending' ORDER BY created_at DESC LIMIT 1`,
        [table_id]
    );
    if (!billHeaderRows.length) return res.json([]);
    const bill_id = billHeaderRows[0].id;
    const [rows] = await db.query(
        `SELECT bb.*, b.name, b.price
      FROM bill_buffets bb
      JOIN buffets b ON bb.buffet_id = b.id
      WHERE bb.bill_id = ?`,
        [bill_id]
    );
    res.json(rows);
};
