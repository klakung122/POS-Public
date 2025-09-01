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

export const getTableStats = async (req, res) => {
    try {
        // นับโต๊ะทั้งหมด
        const [[{ total }]] = await db.query(
            'SELECT COUNT(*) as total FROM tables'
        );
        // นับโต๊ะว่าง (status = 0)
        const [[{ available }]] = await db.query(
            'SELECT COUNT(*) as available FROM tables WHERE status = 0'
        );
        res.json({ total, available });
    } catch (err) {
        res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลสถิติโต๊ะได้' });
    }
};

export const openTable = async (req, res) => {
    try {
        const { table_id, customer_count, user_id, username, user_name, buffets = [] } = req.body;
        const token = uuidv4();

        const [rows] = await db.query(
            'SELECT MAX(round_number) as max_round FROM orders WHERE table_id=?',
            [table_id]
        );
        const round_number = (rows[0].max_round || 0) + 1;

        const openedAtUtc = dayjs().utc();
        const openedAtStr = openedAtUtc.format('YYYY-MM-DD HH:mm:ss');
        const openedAtBkk = openedAtUtc.tz('Asia/Bangkok');
        const todayStr = openedAtBkk.format('YYYY-MM-DD');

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
     WHERE DATE(CONVERT_TZ(created_at, '+00:00', '+07:00')) = ?`,
            [todayStr]
        );
        const billCountToday = billTodayRows[0].bill_count + 1;

        // อัปเดตสถานะโต๊ะ
        await db.query(
            'UPDATE tables SET status = 1, customer_count = ?, opened_at = ?, order_token = ?, current_round = ? WHERE id = ?',
            [customer_count, openedAtStr, token, round_number, table_id]
        );

        // format bill_name (ตามที่ถาม ถ้าเอา BLL16/07/24 01)
        const billName = `BLL${openedAtBkk.format('DDMMYY')}${billCountToday.toString().padStart(2, '0')}`;
        // ถ้าอยากได้ BLL16072401 ก็ใช้ .format('DDMMYY') ได้เหมือนเดิม

        // เช็คบิลค้าง

        const [vatSetting] = await db.query("SELECT * FROM settings WHERE name = 'vat_percent' LIMIT 1");
        const [svcSetting] = await db.query("SELECT * FROM settings WHERE name = 'service_charge_percent' LIMIT 1");
        const [roundingSetting] = await db.query("SELECT * FROM settings WHERE name = 'rounding_mode' LIMIT 1");

        const vat_percent = vatSetting[0]?.status === 1 ? Number(vatSetting[0].value || 0) : 0;
        const vat_mode = vatSetting[0]?.mode === 'include' ? 'include' : 'exclude';
        const service_charge_percent = svcSetting[0]?.status === 1 ? Number(svcSetting[0].value || 0) : 0;
        const rounding_mode = roundingSetting[0]?.mode || 'none';

        let bill_id;
        const [pendingBills] = await db.query(
            "SELECT id FROM bill_headers WHERE table_id = ? AND status = 'pending'",
            [table_id]
        );

        if (pendingBills.length > 0) {
            bill_id = pendingBills[0].id;
        } else {
            const [billHeaderResult] = await db.query(
                `INSERT INTO bill_headers
   (bill_name, table_id, table_name, area_name, user_id, username, user_name,
    total_price, subtotal_price, vat_percent, vat_amount, vat_mode, service_charge_percent, service_charge_amount,
    status, created_at, rounding_mode)
   VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, ?, 0, 0, 'pending', ?, ?)
  `,
                [
                    billName,
                    table_id,
                    table.table_name,
                    table.area_name,
                    user_id,
                    username,
                    user_name,
                    vat_mode,
                    openedAtStr,
                    rounding_mode
                ]
            );
            bill_id = billHeaderResult.insertId;
        }

        let totalBuffet = 0;

        if (Array.isArray(buffets) && buffets.length > 0) {
            // ตรวจสอบก่อนว่าหัวไหนบันทึกไปแล้วในบิลนี้หรือยัง
            const [existingBuffetRows] = await db.query(
                'SELECT buffet_id FROM bill_buffets WHERE bill_id = ?',
                [bill_id]
            );
            const existingBuffetIds = existingBuffetRows.map(row => row.buffet_id);

            for (const b of buffets) {
                if (!existingBuffetIds.includes(b.buffet_id)) {
                    // 1. ดึงรายละเอียด buffet
                    const [rows] = await db.query(
                        'SELECT name, price FROM buffets WHERE id = ?',
                        [b.buffet_id]
                    );
                    const name = rows[0]?.name || "บุฟเฟ่ต์";
                    const price = rows[0]?.price ? Number(rows[0].price) : 0;

                    await db.query(
                        'INSERT INTO bill_buffets (bill_id, buffet_id, quantity) VALUES (?, ?, ?)',
                        [bill_id, b.buffet_id, b.quantity]
                    );

                    // 3. เพิ่มลง bill_items ด้วย
                    await db.query(
                        `INSERT INTO bill_items (bill_id, menu_id, menu_name, quantity, total_price, note)
                VALUES (?, NULL, ?, ?, ?, NULL)`,
                        [bill_id, `[บุฟเฟ่ต์] ${name}`, b.quantity, price * b.quantity, '']
                    );

                    // 4. รวมราคารอบนี้
                    totalBuffet += price * b.quantity;
                }
            }

            // *** หลัง loop เพิ่มหัวบุฟเฟ่ต์เสร็จ ***
            // ดึง total_price เดิม (กันกรณีเปิดโต๊ะแล้วไปเพิ่มเมนูทีหลัง)
            const [headerRows] = await db.query(
                'SELECT total_price FROM bill_headers WHERE id = ?',
                [bill_id]
            );
            const currentTotal = headerRows[0] ? Number(headerRows[0].total_price) : 0;

            // รวมราคารวมเดิมกับราคารอบนี้
            const newTotal = currentTotal + totalBuffet;

            // อัปเดตราคาใน bill_headers
            await db.query(
                'UPDATE bill_headers SET total_price = ? WHERE id = ?',
                [newTotal, bill_id]
            );
        }

        const subtotal_price = isNaN(totalBuffet) ? 0 : totalBuffet;

        const service_charge_amount = +(subtotal_price * (service_charge_percent / 100)).toFixed(2);

        const vat_base = vat_mode === 'include'
            ? subtotal_price - (subtotal_price * vat_percent / (100 + vat_percent))
            : subtotal_price + service_charge_amount;

        const vat_amount = +(vat_base * (vat_percent / 100)).toFixed(2);

        const total_price = vat_mode === 'include'
            ? subtotal_price + service_charge_amount
            : subtotal_price + service_charge_amount + vat_amount;

        function applyRounding(total, mode) {
            let rounded = total;

            if (mode === 'nearest') {
                rounded = Math.round(total);
            } else if (mode === 'up') {
                rounded = Math.ceil(total);
            } else if (mode === 'down') {
                rounded = Math.floor(total);
            }

            const roundingAmount = +(rounded - total).toFixed(2);
            return {
                finalPrice: +rounded.toFixed(2),
                roundingAmount
            };
        }

        const { finalPrice, roundingAmount } = applyRounding(total_price, rounding_mode || 'none');

        await db.query(
            `UPDATE bill_headers SET 
        total_price = ?, 
        subtotal_price = ?, 
        vat_percent = ?, 
        vat_amount = ?, 
        vat_mode = ?, 
        service_charge_percent = ?, 
        service_charge_amount = ?, 
        rounding_amount = ?, 
        final_price = ? 
     WHERE id = ?`,
            [
                total_price,
                subtotal_price,
                vat_percent,
                vat_amount,
                vat_mode,
                service_charge_percent,
                service_charge_amount,
                roundingAmount,
                finalPrice,
                bill_id
            ]
        );

        const io = req.app.get('io');
        io.emit('tables:update');
        io.emit('tables:stat');
        io.emit('bills:summary');
        io.emit('bills:update', { bill_id });
        res.json({
            message: 'เปิดโต๊ะสำเร็จ',
            order_url: `${process.env.FRONTEND_URL}/order/${token}`,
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

        const closeAt = dayjs().utc().format('YYYY-MM-DD HH:mm:ss');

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

        await db.query(
            'DELETE FROM cart_items WHERE table_id = ?',
            [table_id]
        );

        const io = req.app.get('io');
        io.emit('tables:update');
        io.emit('tables:stat');
        res.json({ message: 'ปิดโต๊ะเรียบร้อยแล้ว' });
    } catch (err) {
        res.status(500).json({ error: 'ไม่สามารถปิดโต๊ะได้' });
    }
};

export const getTableByToken = async (req, res) => {
    const { token } = req.query;

    try {
        const [rows] = await db.query(
            `SELECT t.*, a.name AS area 
             FROM tables t 
             LEFT JOIN areas a ON t.area_id = a.id 
             WHERE t.order_token = ? AND t.status = 1`,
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

export const moveTable = async (req, res) => {
    const { from_table_id, to_table_code } = req.body;

    try {
        // 1. ดึงข้อมูลโต๊ะปลายทาง + area_name
        const [targetRows] = await db.query(
            'SELECT t.*, a.name as area_name FROM tables t LEFT JOIN areas a ON t.area_id = a.id WHERE t.table_name = ? LIMIT 1',
            [to_table_code]
        );
        const target = targetRows[0];
        if (!target) return res.status(404).json({ error: 'ไม่พบโต๊ะปลายทาง' });
        if (target.status !== 0) return res.status(400).json({ error: 'โต๊ะปลายทางไม่ว่าง' });

        // 2. ดึงข้อมูลโต๊ะต้นทาง + area_name
        const [fromRows] = await db.query(
            'SELECT t.*, a.name as area_name FROM tables t LEFT JOIN areas a ON t.area_id = a.id WHERE t.id = ?',
            [from_table_id]
        );
        const from = fromRows[0];
        if (!from) return res.status(404).json({ error: 'ไม่พบโต๊ะต้นทาง' });

        // 3. ย้าย orders ใน current_round ไปโต๊ะใหม่
        await db.query(
            `UPDATE orders 
                SET table_id = ?, table_name = ?, area_name = ?
              WHERE table_id = ? AND round_number = ?`,
            [target.id, target.table_name, target.area_name, from.id, from.current_round]
        );

        // 4. ย้าย bill_headers (เฉพาะบิลค้าง) ไปโต๊ะใหม่
        await db.query(
            `UPDATE bill_headers
                SET table_id = ?, table_name = ?, area_name = ?
              WHERE table_id = ? AND status = 'pending'`,
            [target.id, target.table_name, target.area_name, from.id]
        );

        // 5. อัปเดตโต๊ะปลายทาง → ใช้ current_round, opened_at, customer_count, order_token ของโต๊ะเดิม
        await db.query(
            `UPDATE tables
                SET status = 1, customer_count = ?, opened_at = ?, current_round = ?, order_token = ?
              WHERE id = ?`,
            [from.customer_count, from.opened_at, from.current_round, from.order_token, target.id]
        );

        // 6. รีเซ็ตโต๊ะเดิม
        await db.query(
            `UPDATE tables
                SET status = 0, customer_count = 0, opened_at = NULL, current_round = NULL, order_token = NULL
              WHERE id = ?`,
            [from.id]
        );

        res.json({ success: true, target_table_id: target.id, target_table_name: target.table_name });
    } catch (err) {
        console.error('Move table error:', err);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' });
    }
};

export const getOrderToken = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query(
            'SELECT order_token FROM tables WHERE id = ? AND status = 1',
            [id]
        );

        if (rows.length > 0 && rows[0].order_token) {
            res.json({
                order_url: `${process.env.FRONTEND_URL}/order/${rows[0].order_token}`
            });
        } else {
            res.status(404).json({ message: 'ไม่พบ order_token ของโต๊ะนี้ หรือโต๊ะไม่ได้เปิดใช้งาน' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในเซิร์ฟเวอร์' });
    }
};