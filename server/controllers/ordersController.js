import db from '../db.js';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

export const createOrderFromCart = async (req, res) => {
    const { table_id } = req.body;
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        const created_at = dayjs().utc().format('YYYY-MM-DD HH:mm:ss');
        const todayStr = dayjs().tz('Asia/Bangkok').format('YYYY-MM-DD');
        const todayOrderNumStr = dayjs().tz('Asia/Bangkok').format('DDMMYY');

        const [todayOrders] = await conn.query(
            `SELECT COUNT(*) as count 
     FROM orders 
     WHERE DATE(CONVERT_TZ(created_at, '+00:00', '+07:00')) = ?`,
            [todayStr]
        );
        const orderSuffix = String(todayOrders[0].count + 1).padStart(2, '0');

        // 1. ดึง cart items ของโต๊ะนี้
        const [cartItems] = await conn.query(
            'SELECT * FROM cart_items WHERE table_id = ?', [table_id]
        );
        if (cartItems.length === 0) throw new Error('Cart ว่าง');

        // 2. ดึง current_round จาก tables
        const [tableRows] = await conn.query(
            'SELECT current_round, table_name, area_id FROM tables WHERE id=?', [table_id]
        );
        const tableInfo = tableRows[0];
        if (!tableInfo?.current_round) throw new Error('ไม่พบเลขรอบโต๊ะ');

        const [areaRows] = await conn.query(
            'SELECT name FROM areas WHERE id=?', [tableInfo.area_id]
        );
        const areaName = areaRows[0]?.name || '';

        // 3. รวมยอดรวม order
        const total_price = cartItems.reduce((sum, i) => sum + Number(i.total_price), 0);

        // 4. insert orders
        const [orderResult] = await conn.query(`
    INSERT INTO orders (table_id, table_name, area_name, status, total_price, round_number, created_at)
    VALUES (?, ?, ?, 'pending', ?, ?, ?)`,
            [table_id, tableInfo.table_name, areaName, total_price, tableInfo.current_round, created_at]
        );
        const order_id = orderResult.insertId;

        const order_number = `ORD${todayOrderNumStr}${orderSuffix}`;

        await conn.query(
            `UPDATE orders SET order_number = ? WHERE id = ?`,
            [order_number, order_id]
        );

        // 5. insert order_items + order_item_choices (เหมือนเดิม)
        for (const cartItem of cartItems) {
            // 1. ดึงชื่อเมนู
            const [menuRow] = await conn.query(
                `SELECT name FROM menus WHERE id = ?`, [cartItem.menu_id]
            );
            const menuName = menuRow[0]?.name || '';

            // 2. insert order_items (เพิ่ม menu_name)
            const [orderItemResult] = await conn.query(
                `INSERT INTO order_items (order_id, menu_id, menu_name, quantity, note, total_price, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    order_id,
                    cartItem.menu_id,
                    menuName,
                    cartItem.quantity,
                    cartItem.note,
                    cartItem.total_price,
                    created_at
                ]
            );
            const order_item_id = orderItemResult.insertId;

            // 3. ดึง choices ของ cartItem นี้
            const [choices] = await conn.query(
                `SELECT choice_id FROM cart_item_choices WHERE cart_item_id = ?`,
                [cartItem.id]
            );
            if (choices.length > 0) {
                for (const c of choices) {
                    // ดึง label ของ choice
                    const [choiceRow] = await conn.query(
                        `SELECT label FROM choices WHERE id = ?`, [c.choice_id]
                    );
                    const choiceLabel = choiceRow[0]?.label || '';
                    // **INSERT พร้อม label เลย**
                    await conn.query(
                        `INSERT INTO order_item_choices (order_item_id, choice_id, choice_label)
                 VALUES (?, ?, ?)`,
                        [order_item_id, c.choice_id, choiceLabel]
                    );
                }
            }
        }

        // 6. ลบ cart เดิม (fix IN ... ข้างบนด้วย)
        const cartItemIds = cartItems.map(i => i.id);
        if (cartItemIds.length > 0) {
            const inClause = cartItemIds.map(() => '?').join(',');
            await conn.query(
                `DELETE FROM cart_item_choices WHERE cart_item_id IN (${inClause})`,
                cartItemIds
            );
        }
        await conn.query(`DELETE FROM cart_items WHERE table_id = ?`, [table_id]);

        await conn.commit();
        const io = req.app.get('io');
        io.emit('orders:new');
        io.emit('orders:update');
        res.json({ success: true, order_id, order_number });
    } catch (err) {
        await conn.rollback();
        console.error('❌ สร้าง order ล้มเหลว:', err);
        res.status(500).json({ error: 'สั่งอาหารไม่สำเร็จ', detail: err.message });
    } finally {
        conn.release();
    }
};

export const getCurrentOrderByTable = async (req, res) => {
    const { table_id, lang = 'th' } = req.query;

    try {
        // 1. หาค่า current_round
        const [tablesRows] = await db.query(
            'SELECT current_round FROM tables WHERE id=?',
            [table_id]
        );
        const currentRound = tablesRows[0]?.current_round;
        if (!currentRound) return res.json([]);

        // 2. ดึง orders ทั้งหมดของโต๊ะนี้ใน current_round
        const [orders] = await db.query(
            `SELECT * FROM orders WHERE table_id = ? AND round_number = ?`,
            [table_id, currentRound]
        );
        if (orders.length === 0) return res.json([]);

        const orderIds = orders.map(o => o.id);

        // 3. ดึง order_items ทั้งหมดใน orders พวกนี้ (multi-lang menu name)
        let items = [];
        if (orderIds.length > 0) {
            const [orderItems] = await db.query(
                `SELECT oi.*, COALESCE(mt.name, m.name) AS menu_name, m.image_url, o.status as status
                 FROM order_items oi
                 JOIN menus m ON oi.menu_id = m.id
                 LEFT JOIN menu_translations mt ON mt.menu_id = m.id AND mt.lang_code = ?
                 JOIN orders o ON oi.order_id = o.id
                 WHERE oi.order_id IN (?)`,
                [lang, orderIds]
            );
            items = orderItems;
        }

        // 4. choices ของแต่ละ item (multi-lang label)
        const orderItemIds = items.map(i => i.id);
        let choiceMap = {};
        if (orderItemIds.length > 0) {
            const [choices] = await db.query(
                `SELECT oic.order_item_id, c.id AS choice_id, COALESCE(ct.label, c.label) AS label
                 FROM order_item_choices oic
                 JOIN choices c ON oic.choice_id = c.id
                 LEFT JOIN choice_translations ct ON ct.choice_id = c.id AND ct.lang_code = ?
                 WHERE oic.order_item_id IN (?)`,
                [lang, orderItemIds]
            );
            choiceMap = orderItemIds.reduce((acc, id) => {
                acc[id] = choices.filter(c => c.order_item_id === id).map(c => ({
                    id: c.choice_id,
                    label: c.label,
                }));
                return acc;
            }, {});
        }

        // 5. map ใส่ choices ให้แต่ละ item
        const result = items.map(item => ({
            ...item,
            choices: choiceMap[item.id] || []
        }));

        res.json(result);

    } catch (err) {
        console.error('❌ โหลด order รอบปัจจุบันล้มเหลว:', err);
        res.status(500).json({ error: 'โหลดออเดอร์ไม่สำเร็จ' });
    }
};

export const getOrders = async (req, res) => {
    try {
        let whereSql = 'WHERE 1=1';
        const params = [];

        // filter status
        if (req.query.status) {
            whereSql += ' AND o.status = ?';
            params.push(req.query.status);
        }
        // filter วันที่
        if (req.query.date && req.query.date.length === 6) {
            // "ddmmyy" → filter ที่ order_number
            whereSql += ' AND SUBSTRING(o.order_number, 4, 6) = ?';
            params.push(req.query.date);
        }
        // filter search (สมมติหาเลข order_number)
        if (req.query.search) {
            whereSql += ' AND o.order_number LIKE ?';
            params.push('%' + req.query.search + '%');
        }

        // pagination
        let limitSql = '';
        let limit = parseInt(req.query.limit) || 100;
        let page = parseInt(req.query.page) || 1;
        let offset = (page - 1) * limit;
        limitSql = ` LIMIT ${limit} OFFSET ${offset}`;

        const [orders] = await db.query(
            `SELECT o.id, o.order_number, o.table_id, o.table_name, o.area_name, o.status, o.total_price, 
            CONVERT_TZ(o.created_at, '+00:00', '+07:00') AS created_at, 
            o.round_number
     FROM orders o
     ${whereSql}
     ORDER BY o.created_at DESC
     ${limitSql}`,
            params
        );

        if (orders.length === 0) return res.json([]);

        // items, choices ตามโค้ดเดิม...
        const orderIds = orders.map(o => o.id);
        let items = [];
        if (orderIds.length > 0) {
            const [orderItems] = await db.query(
                `SELECT oi.*, oi.menu_name
                 FROM order_items oi
                 WHERE oi.order_id IN (?)`,
                [orderIds]
            );
            items = orderItems;
        }

        const orderItemIds = items.map(i => i.id);
        let choiceMap = {};
        if (orderItemIds.length > 0) {
            const [choices] = await db.query(
                `SELECT oic.order_item_id, oic.choice_id, oic.choice_label
                 FROM order_item_choices oic
                 WHERE oic.order_item_id IN (?)`,
                [orderItemIds]
            );
            choiceMap = orderItemIds.reduce((acc, id) => {
                acc[id] = choices.filter(c => c.order_item_id === id).map(c => ({
                    id: c.choice_id,
                    label: c.choice_label,
                }));
                return acc;
            }, {});
        }

        const itemsWithChoices = items.map(item => ({
            ...item,
            choices: choiceMap[item.id] || []
        }));

        const orderMap = {};
        for (const o of orders) {
            orderMap[o.id] = {
                ...o,
                items: []
            };
        }
        for (const item of itemsWithChoices) {
            orderMap[item.order_id]?.items.push(item);
        }

        res.json(Object.values(orderMap));
    } catch (err) {
        console.error('❌ โหลด orders ล้มเหลว:', err);
        res.status(500).json({ error: 'โหลดออเดอร์ไม่สำเร็จ' });
    }
};

export const completeOrder = async (req, res) => {
    const { order_id } = req.body;
    const conn = await db.getConnection();

    try {
        // 1. เปลี่ยนสถานะ order
        await conn.query("UPDATE orders SET status = 'completed' WHERE id = ?", [order_id]);

        // 2. ดึง order, order_items, choices
        const [[order]] = await conn.query("SELECT * FROM orders WHERE id = ?", [order_id]);
        if (!order) return res.status(404).json({ error: "ไม่พบ order นี้" });

        // 3. หา bill ที่ pending ของโต๊ะนี้
        const [[bill]] = await conn.query(
            "SELECT * FROM bill_headers WHERE table_id = ? AND status = 'pending'",
            [order.table_id]
        );
        if (!bill) return res.status(404).json({ error: "ไม่พบบิลของโต๊ะนี้" });

        const billId = bill.id;

        // 4. ดึงรายการใน order นี้
        const [orderItems] = await conn.query("SELECT * FROM order_items WHERE order_id = ?", [order_id]);

        // LOOP: insert/update bill_items และ choices
        for (const item of orderItems) {
            const [itemChoices] = await conn.query(
                "SELECT choice_id, choice_label FROM order_item_choices WHERE order_item_id = ?",
                [item.id]
            );

            const [billItems] = await conn.query(
                "SELECT * FROM bill_items WHERE bill_id = ? AND menu_id = ? AND note <=> ?",
                [billId, item.menu_id, item.note || null]
            );

            let found = false;

            for (const bItem of billItems) {
                const [bChoices] = await conn.query(
                    "SELECT choice_id FROM bill_item_choices WHERE bill_item_id = ?",
                    [bItem.id]
                );

                const itemChoiceIds = itemChoices.map(c => String(c.choice_id)).sort();
                const billChoiceIds = bChoices.map(c => String(c.choice_id)).sort();

                if (JSON.stringify(itemChoiceIds) === JSON.stringify(billChoiceIds)) {
                    await conn.query(
                        "UPDATE bill_items SET quantity = quantity + ?, total_price = total_price + ? WHERE id = ?",
                        [item.quantity, item.total_price, bItem.id]
                    );
                    found = true;
                    break;
                }
            }

            if (!found) {
                const [billItemResult] = await conn.query(
                    "INSERT INTO bill_items (bill_id, menu_id, menu_name, quantity, total_price, note) VALUES (?, ?, ?, ?, ?, ?)",
                    [billId, item.menu_id, item.menu_name, item.quantity, item.total_price, item.note]
                );
                const billItemId = billItemResult.insertId;
                for (const choice of itemChoices) {
                    await conn.query(
                        "INSERT INTO bill_item_choices (bill_item_id, choice_id, choice_label) VALUES (?, ?, ?)",
                        [billItemId, choice.choice_id, choice.choice_label]
                    );
                }
            }
        }

        // ✅ คำนวณราคาหลังจาก loop จบแล้ว
        const [[billConfig]] = await conn.query(
            "SELECT service_charge_percent, vat_percent, vat_mode, rounding_mode FROM bill_headers WHERE id = ?",
            [billId]
        );

        const [[{ subtotal_price }]] = await conn.query(
            "SELECT IFNULL(SUM(total_price), 0) AS subtotal_price FROM bill_items WHERE bill_id = ?",
            [billId]
        );

        function applyRounding(total, mode) {
            let rounded = total;

            if (mode === 'nearest') {
                // ปัดเป็นจำนวนเต็มแบบปกติ: 0.5 ขึ้น, ต่ำกว่าปัดลง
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

        const scPercent = Number(billConfig.service_charge_percent || 0);
        const vatPercent = Number(billConfig.vat_percent || 0);
        const vatMode = billConfig.vat_mode || 'exclude';
        const subtotal = Number(subtotal_price) || 0;

        const serviceChargeAmount = +(subtotal * scPercent / 100).toFixed(2);

        let vatAmount = 0;
        let totalPrice = 0;

        if (vatMode === 'exclude') {
            vatAmount = +((subtotal + serviceChargeAmount) * vatPercent / 100).toFixed(2);
            totalPrice = +(subtotal + serviceChargeAmount + vatAmount).toFixed(2);
        } else {
            const totalBeforeVat = +(subtotal + serviceChargeAmount).toFixed(2);
            vatAmount = +(totalBeforeVat * vatPercent / (100 + vatPercent)).toFixed(2);
            totalPrice = totalBeforeVat;
        }

        const { finalPrice, roundingAmount } = applyRounding(totalPrice, billConfig.rounding_mode || 'none');

        try {
            await conn.query(
                `UPDATE bill_headers SET 
        subtotal_price = ?, 
        service_charge_amount = ?, 
        vat_amount = ?, 
        total_price = ?, 
        rounding_amount = ?, 
        final_price = ?
     WHERE id = ?`,
                [
                    subtotal_price,
                    serviceChargeAmount,
                    vatAmount,
                    totalPrice,
                    roundingAmount,
                    finalPrice,
                    billId
                ]
            );
        } catch (err) {
            console.error("❌ UPDATE bill_headers failed:", err);
            throw err;
        }

        const io = req.app.get('io');
        io.emit('bills:summary');
        io.emit('bills:update', { bill_id: billId });
        conn.release();
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        conn.release();
        res.status(500).json({ error: "เปลี่ยนสถานะไม่สำเร็จ" });
    }
};

export const cancelOrder = async (req, res) => {
    const { order_id } = req.body;
    try {
        await db.query(
            "UPDATE orders SET status = 'cancelled' WHERE id = ?",
            [order_id]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "ยกเลิกออเดอร์ไม่สำเร็จ" });
    }
};