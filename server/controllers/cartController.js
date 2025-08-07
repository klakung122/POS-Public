import db from '../db.js';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

export const addToCart = async (req, res) => {
    const { table_id, menu_id, quantity, note, choices } = req.body;

    if (!table_id || !menu_id || !quantity) {
        return res.status(400).json({ error: 'ข้อมูลไม่ครบ' });
    }

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // 1. ดึงราคาจากเมนู
        const [menuRows] = await conn.query(
            `SELECT price FROM menus WHERE id = ?`, [menu_id]
        );
        if (menuRows.length === 0) throw new Error('ไม่พบเมนู');
        let basePrice = Number(menuRows[0].price);

        const [buffetRows] = await conn.query(
            `SELECT bmi.is_buffet_included 
   FROM buffet_menu_items bmi
   JOIN bill_buffets bb ON bb.buffet_id = bmi.buffet_id
   JOIN bill_headers bh ON bh.id = bb.bill_id
   WHERE bh.table_id = ? AND bh.status = 'pending' AND bmi.menu_id = ?`,
            [table_id, menu_id]
        );

        let isBuffetIncluded = false;
        if (buffetRows.length > 0 && buffetRows[0].is_buffet_included === 1) {
            isBuffetIncluded = true;
        }

        if (isBuffetIncluded) {
            basePrice = 0;
        }

        // 2. ดึง extra_price ของ choices ทั้งหมด (ถ้ามี)
        let extraPrice = 0;
        let sortedChoices = [];
        if (choices && Array.isArray(choices) && choices.length > 0) {
            // sort choices (เพื่อเปรียบเทียบแบบตรงกัน)
            sortedChoices = choices.map(Number).sort((a, b) => a - b);
            const [choiceRows] = await conn.query(
                `SELECT id, extra_price FROM choices WHERE id IN (?)`, [sortedChoices]
            );
            extraPrice = choiceRows.reduce((sum, row) => sum + Number(row.extra_price || 0), 0);
        }

        const totalPrice = (basePrice + extraPrice) * Number(quantity);

        // 3. CHECK: มี cart item แบบเดียวกันในโต๊ะนี้มั้ย (menu_id + note + choices เหมือนกัน)
        let foundItem = null;
        const [items] = await conn.query(
            `SELECT ci.id, ci.quantity
             FROM cart_items ci
             WHERE ci.table_id = ? AND ci.menu_id = ? AND (ci.note = ? OR (ci.note IS NULL AND ? IS NULL))`,
            [table_id, menu_id, note || null, note || null]
        );

        if (items.length > 0) {
            for (const item of items) {
                // ดึง choices id ของ cart item นี้
                const [rows] = await conn.query(
                    `SELECT choice_id FROM cart_item_choices WHERE cart_item_id = ? ORDER BY choice_id`, [item.id]
                );
                const dbChoices = rows.map(row => row.choice_id);
                if (
                    dbChoices.length === sortedChoices.length &&
                    dbChoices.every((v, i) => v === sortedChoices[i])
                ) {
                    foundItem = item;
                    break;
                }
            }
        }

        if (foundItem) {
            // 4. ถ้ามีอยู่แล้ว → update quantity, update total_price
            const newQty = foundItem.quantity + Number(quantity);
            const newTotalPrice = (basePrice + extraPrice) * newQty;
            await conn.query(
                `UPDATE cart_items SET quantity = ?, total_price = ? WHERE id = ?`,
                [newQty, newTotalPrice, foundItem.id]
            );
            await conn.commit();
            return res.json({ success: true, cart_item_id: foundItem.id, total_price: newTotalPrice });
        } else {
            const created_at = dayjs().utc().format('YYYY-MM-DD HH:mm:ss');
            // 5. ถ้าไม่มี → insert ใหม่
            const [result] = await conn.query(
                `INSERT INTO cart_items (table_id, menu_id, quantity, note, total_price, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
                [table_id, menu_id, quantity, note || null, totalPrice, created_at]
            );
            const cart_item_id = result.insertId;

            // insert choices ถ้ามี
            if (sortedChoices.length > 0) {
                const values = sortedChoices.map(choice_id => [cart_item_id, choice_id]);
                await conn.query(
                    `INSERT INTO cart_item_choices (cart_item_id, choice_id) VALUES ?`,
                    [values]
                );
            }

            await conn.commit();
            return res.json({ success: true, cart_item_id, total_price: totalPrice });
        }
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
    const { lang = 'th' } = req.query;

    try {
        const [items] = await db.query(`
            SELECT 
                ci.id AS cart_item_id, 
                ci.menu_id, 
                ci.quantity, 
                ci.note, 
                ci.total_price, 
                COALESCE(mt.name, m.name) AS menu_name, 
                m.image_url
            FROM cart_items ci
            JOIN menus m ON ci.menu_id = m.id
            LEFT JOIN menu_translations mt ON mt.menu_id = m.id AND mt.lang_code = ?
            WHERE ci.table_id = ?
        `, [lang, table_id]);

        const cartItemIds = items.map(item => item.cart_item_id);
        let choiceMap = {};

        if (cartItemIds.length > 0) {
            const [choices] = await db.query(`
                SELECT 
                    cic.cart_item_id, 
                    c.id AS choice_id, 
                    COALESCE(ct.label, c.label) AS label
                FROM cart_item_choices cic
                JOIN choices c ON cic.choice_id = c.id
                LEFT JOIN choice_translations ct ON ct.choice_id = c.id AND ct.lang_code = ?
                WHERE cic.cart_item_id IN (?)
            `, [lang, cartItemIds]);

            choiceMap = cartItemIds.reduce((acc, id) => {
                acc[id] = choices
                    .filter(c => c.cart_item_id === id)
                    .map(c => ({ id: c.choice_id, label: c.label }));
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
    const { cart_item_id } = req.body;

    if (!cart_item_id) return res.status(400).json({ error: 'ต้องระบุ cart_item_id' });

    try {
        const [items] = await db.query(
            `SELECT * FROM cart_items WHERE id = ? LIMIT 1`, [cart_item_id]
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