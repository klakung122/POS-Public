import db from '../db.js';

export const addToCart = async (req, res) => {
    const { table_id, menu_id, quantity, note, choices } = req.body;

    if (!table_id || !menu_id || !quantity) {
        return res.status(400).json({ error: 'ข้อมูลไม่ครบ' });
    }

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // 👉 1. insert into cart_items
        const [result] = await conn.query(
            `INSERT INTO cart_items (table_id, menu_id, quantity, note) VALUES (?, ?, ?, ?)`,
            [table_id, menu_id, quantity, note || null]
        );

        const cart_item_id = result.insertId;

        // 👉 2. insert choices ถ้ามี
        if (choices && Array.isArray(choices) && choices.length > 0) {
            const values = choices.map(choice_id => [cart_item_id, choice_id]);
            await conn.query(
                `INSERT INTO cart_item_choices (cart_item_id, choice_id) VALUES ?`,
                [values]
            );
        }

        await conn.commit();
        res.json({ success: true, cart_item_id });
    } catch (err) {
        await conn.rollback();
        console.error('❌ เพิ่มรายการลงตะกร้าล้มเหลว:', err);
        res.status(500).json({ error: 'เพิ่มรายการลงตะกร้าไม่สำเร็จ' });
    } finally {
        conn.release();
    }
};

export const getCartCountByTableId = async (req, res) => {
    const { table_id } = req.params;

    try {
        const [rows] = await db.query(
            `SELECT COUNT(*) as count FROM cart_items WHERE table_id = ?`,
            [table_id]
        );
        res.json({ count: rows[0].count });
    } catch (err) {
        console.error('❌ ดึงจำนวนตะกร้าล้มเหลว:', err);
        res.status(500).json({ error: 'ไม่สามารถดึงจำนวนตะกร้าได้' });
    }
};

export const getCartByTableId = async (req, res) => {
    const { table_id } = req.params;

    try {
        const [items] = await db.query(`
      SELECT ci.id AS cart_item_id, ci.menu_id, ci.quantity, ci.note, m.name AS menu_name
      FROM cart_items ci
      JOIN menus m ON ci.menu_id = m.id
      WHERE ci.table_id = ?
    `, [table_id]);

        // ดึง choices ของแต่ละรายการ
        const cartItemIds = items.map(item => item.cart_item_id);
        let choiceMap = {};

        if (cartItemIds.length > 0) {
            const [choices] = await db.query(`
        SELECT cic.cart_item_id, c.id AS choice_id
        FROM cart_item_choices cic
        JOIN choices c ON cic.choice_id = c.id
        WHERE cic.cart_item_id IN (?)
      `, [cartItemIds]);

            choiceMap = cartItemIds.reduce((acc, id) => {
                acc[id] = choices.filter(c => c.cart_item_id === id).map(c => ({ id: c.choice_id }));
                return acc;
            }, {});
        }

        const withChoices = items.map(item => ({
            ...item,
            choices: choiceMap[item.cart_item_id] || []
        }));

        res.json(withChoices);

    } catch (err) {
        console.error('โหลด cart ล้มเหลว:', err);
        res.status(500).json({ error: 'โหลด cart ไม่ได้' });
    }
};

export const decreaseCartItem = async (req, res) => {
    const { table_id, menu_id } = req.body;

    try {
        const [items] = await db.query(
            `SELECT * FROM cart_items WHERE table_id = ? AND menu_id = ? ORDER BY id LIMIT 1`,
            [table_id, menu_id]
        );

        if (items.length === 0) return res.status(404).json({ error: 'ไม่พบรายการนี้' });

        const item = items[0];

        if (item.quantity <= 1) {
            await db.query(`DELETE FROM cart_items WHERE id = ?`, [item.id]);
        } else {
            await db.query(`UPDATE cart_items SET quantity = quantity - 1 WHERE id = ?`, [item.id]);
        }

        res.json({ success: true });
    } catch (err) {
        console.error('ลดจำนวนล้มเหลว:', err);
        res.status(500).json({ error: 'ลดจำนวนไม่สำเร็จ' });
    }
};