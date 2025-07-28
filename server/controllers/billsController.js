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

        // 1. ดึงรายการ bill_items ทั้งหมด
        const [itemsRaw] = await db.query(
            `SELECT * FROM bill_items WHERE bill_id = ?`,
            [bill_id]
        );

        // 2. ดึง buffet_menu_items ทั้งหมดที่ใช้ใน bill นี้
        const [buffetMenuRows] = await db.query(
            `SELECT bmi.menu_id, bmi.is_buffet_included
       FROM bill_buffets bb
       JOIN buffet_menu_items bmi ON bb.buffet_id = bmi.buffet_id
       WHERE bb.bill_id = ?`,
            [bill_id]
        );

        // 3. สร้าง Map เพื่อ lookup เมนูว่าร่วมในบุฟเฟ่ต์หรือไม่
        const buffetIncludedMap = new Map();
        for (const row of buffetMenuRows) {
            if (!buffetIncludedMap.has(row.menu_id)) {
                buffetIncludedMap.set(row.menu_id, row.is_buffet_included);
            }
        }

        // 4. map choices และแปะ is_buffet_included
        const itemsWithChoices = await Promise.all(
            itemsRaw.map(async item => {
                const [choices] = await db.query(
                    'SELECT * FROM bill_item_choices WHERE bill_item_id = ?', [item.id]
                );
                return {
                    ...item,
                    choices,
                    is_buffet_included: buffetIncludedMap.get(item.menu_id) ?? null
                };
            })
        );

        // 5. กรองเมนูที่ is_buffet_included === 1 ออก
        const filteredItems = itemsWithChoices.filter(
            item => item.is_buffet_included !== 1
        );

        // 6. ดึงหัวบุฟเฟ่ต์แนบไปด้วย
        const [buffets] = await db.query(
            `SELECT bb.*, b.name, b.price
       FROM bill_buffets bb
       JOIN buffets b ON bb.buffet_id = b.id
       WHERE bb.bill_id = ?`,
            [bill_id]
        );

        res.json({
            ...header,
            items: filteredItems,
            buffets
        });
    } catch (err) {
        console.error("❌ getBillById error:", err);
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
        const { status, date, search, sum } = req.query;
        if (sum === 'true') {
            let sql = `
        SELECT IFNULL(SUM(total_price),0) AS total
        FROM bill_headers
        WHERE status = 'completed'
    `;
            const params = [];
            if (req.query.start_date && req.query.end_date) {
                sql += ' AND DATE(close_at) BETWEEN ? AND ?';
                params.push(req.query.start_date, req.query.end_date);
            } else if (date && date.length === 6) {
                sql += ' AND SUBSTRING(bill_name, 4, 6) = ?';
                params.push(date);
            } else {
                sql += ' AND DATE(close_at) = CURDATE()';
            }
            const [rows] = await db.query(sql, params);
            return res.json({ total: rows[0].total || 0 });
        }

        if (sum === 'count') {
            let sql = `
        SELECT COUNT(*) AS count
        FROM bill_headers
        WHERE status = 'completed'
    `;
            const params = [];
            if (req.query.start_date && req.query.end_date) {
                sql += ' AND DATE(close_at) BETWEEN ? AND ?';
                params.push(req.query.start_date, req.query.end_date);
            } else if (date && date.length === 6) {
                sql += ' AND SUBSTRING(bill_name, 4, 6) = ?';
                params.push(date);
            } else {
                sql += ' AND DATE(close_at) = CURDATE()';
            }
            const [rows] = await db.query(sql, params);
            return res.json({ count: rows[0].count || 0 });
        }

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
        if (search && search.length > 7) {
            sql += ' AND b.bill_name LIKE ?';
            params.push(`BLL${search}%`);
        }
        else if (date && date.length === 6) {
            sql += ' AND SUBSTRING(b.bill_name, 4, 6) = ?';
            params.push(date);
        }

        if (status) {
            sql += ' AND b.status = ?';
            params.push(status);
        }

        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error('❌ GET bills error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const getBillsChart = async (req, res) => {
    try {
        const { start_date, end_date, group_by = 'day' } = req.query;

        let sql = '';
        let params = [];

        if (group_by === 'hour') {
            sql = `
        SELECT HOUR(close_at) AS label, IFNULL(SUM(total_price),0) AS value
        FROM bill_headers
        WHERE status = 'completed'
        AND DATE(close_at) = ?
        GROUP BY label
        ORDER BY label
    `;
            params = [start_date];
        }
        else if (group_by === 'month') {
            sql = `
                SELECT DATE_FORMAT(close_at, '%Y-%m') AS label, IFNULL(SUM(total_price),0) AS value
                FROM bill_headers
                WHERE status = 'completed'
                AND close_at BETWEEN ? AND ?
                GROUP BY label
                ORDER BY label
            `;
            params = [start_date, end_date];
        }
        else { // default: group by day
            sql = `
        SELECT DATE_FORMAT(close_at, '%Y-%m-%d') AS label, IFNULL(SUM(total_price),0) AS value
        FROM bill_headers
        WHERE status = 'completed'
        AND DATE(close_at) BETWEEN ? AND ?
        GROUP BY label
        ORDER BY label
    `;
            params = [start_date, end_date];
        }

        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error('❌ GET bills chart error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const getBillsPieChart = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        let sql, params;

        if (start_date === end_date) {
            // วันเดียว
            sql = `
                SELECT 
                    bi.menu_name AS label, 
                    SUM(bi.total_price) AS value
                FROM bill_items bi
                JOIN bill_headers bh ON bi.bill_id = bh.id
                WHERE bh.status = 'completed'
                AND DATE(bh.close_at) = ?
                GROUP BY bi.menu_id, bi.menu_name
                ORDER BY value DESC
            `;
            params = [start_date];
        } else {
            // หลายวัน
            const startDateTime = start_date + " 00:00:00";
            const endDateTime = end_date + " 23:59:59";
            sql = `
                SELECT 
                    bi.menu_name AS label, 
                    SUM(bi.total_price) AS value
                FROM bill_items bi
                JOIN bill_headers bh ON bi.bill_id = bh.id
                WHERE bh.status = 'completed'
                AND bh.close_at BETWEEN ? AND ?
                GROUP BY bi.menu_id, bi.menu_name
                ORDER BY value DESC
            `;
            params = [startDateTime, endDateTime];
        }

        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error('❌ GET bills pie chart error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const getTodayAndYesterdaySales = async (req, res) => {
    try {
        // ใช้ NOW() ของ MySQL (time zone ไทยอยู่แล้ว)
        // - TODAY: วันที่วันนี้ 00:00:00 ถึง 23:59:59
        // - YESTERDAY: วันที่เมื่อวาน 00:00:00 ถึง 23:59:59

        // สรุปยอดขายวันนี้
        const [todayRows] = await db.query(`
            SELECT IFNULL(SUM(total_price),0) as today_total
            FROM bill_headers
            WHERE DATE(created_at) = CURDATE()
        `);

        // สรุปยอดขายเมื่อวาน
        const [yesterdayRows] = await db.query(`
            SELECT IFNULL(SUM(total_price),0) as yesterday_total
            FROM bill_headers
            WHERE DATE(created_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
        `);

        res.json({
            today_total: todayRows[0].today_total,
            yesterday_total: yesterdayRows[0].yesterday_total
        });
    } catch (err) {
        res.status(500).json({ error: 'ไม่สามารถดึงยอดขายได้' });
    }
};