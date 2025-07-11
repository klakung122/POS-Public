import db from '../db.js';

export const createOrderFromCart = async (req, res) => {
    const { table_id } = req.body;
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // 1. ดึง cart items ของโต๊ะนี้
        const [cartItems] = await conn.query(
            'SELECT * FROM cart_items WHERE table_id = ?', [table_id]
        );
        if (cartItems.length === 0) throw new Error('Cart ว่าง');

        // 2. ดึง current_round จาก tables
        const [tableRows] = await conn.query(
            'SELECT current_round FROM tables WHERE id=?', [table_id]
        );
        const round_number = tableRows[0]?.current_round;
        if (!round_number) throw new Error('ไม่พบเลขรอบโต๊ะ');

        // 3. รวมยอดรวม order
        const total_price = cartItems.reduce((sum, i) => sum + Number(i.total_price), 0);

        // 4. insert orders
        const [orderResult] = await conn.query(`
            INSERT INTO orders (table_id, status, total_price, round_number)
            VALUES (?, 'pending', ?, ?)
        `, [table_id, total_price, round_number]);
        const order_id = orderResult.insertId;

        // 5. insert order_items + order_item_choices (เหมือนเดิม)
        for (const cartItem of cartItems) {
            const [orderItemResult] = await conn.query(
                `INSERT INTO order_items (order_id, menu_id, quantity, note, total_price)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    order_id,
                    cartItem.menu_id,
                    cartItem.quantity,
                    cartItem.note,
                    cartItem.total_price
                ]
            );
            const order_item_id = orderItemResult.insertId;

            // ดึง choices
            const [choices] = await conn.query(
                `SELECT choice_id FROM cart_item_choices WHERE cart_item_id = ?`,
                [cartItem.id]
            );
            if (choices.length > 0) {
                const values = choices.map(c => [order_item_id, c.choice_id]);
                await conn.query(
                    `INSERT INTO order_item_choices (order_item_id, choice_id) VALUES ?`,
                    [values]
                );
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
        res.json({ success: true, order_id });
    } catch (err) {
        await conn.rollback();
        console.error('❌ สร้าง order ล้มเหลว:', err);
        res.status(500).json({ error: 'สั่งอาหารไม่สำเร็จ', detail: err.message });
    } finally {
        conn.release();
    }
};

export const getCurrentOrderByTable = async (req, res) => {
    const { table_id } = req.query;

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

        // 3. ดึง order_items ทั้งหมดใน orders พวกนี้
        let items = [];
        if (orderIds.length > 0) {
            const [orderItems] = await db.query(
                `SELECT oi.*, m.name AS menu_name, m.image_url, o.status as status
         FROM order_items oi
         JOIN menus m ON oi.menu_id = m.id
         JOIN orders o ON oi.order_id = o.id
         WHERE oi.order_id IN (?)`,
                [orderIds]
            );
            items = orderItems;
        }

        // 4. choices ของแต่ละ item
        const orderItemIds = items.map(i => i.id);
        let choiceMap = {};
        if (orderItemIds.length > 0) {
            const [choices] = await db.query(
                `SELECT oic.order_item_id, c.id AS choice_id, c.label
                 FROM order_item_choices oic
                 JOIN choices c ON oic.choice_id = c.id
                 WHERE oic.order_item_id IN (?)`,
                [orderItemIds]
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
