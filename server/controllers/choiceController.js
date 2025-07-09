import db from '../db.js';

export const createChoiceGroup = async (req, res) => {
    const { groupName, isRequired, multipleChoice, maxChoices, choices } = req.body;

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        const [groupResult] = await conn.query(
            `INSERT INTO choice_groups (name, is_required, is_multiple, max_choices) VALUES (?, ?, ?, ?)`,
            [groupName, isRequired, multipleChoice, maxChoices]
        );

        const groupId = groupResult.insertId;

        const choiceInsertPromises = choices.map(choice => {
            return conn.query(
                `INSERT INTO choices (group_id, label, price_mode, extra_price) VALUES (?, ?, ?, ?)`,
                [groupId, choice.label, choice.priceMode, choice.extraPrice || 0]
            );
        });

        await Promise.all(choiceInsertPromises);
        await conn.commit();

        res.status(201).json({ message: 'สร้างตัวเลือกสำเร็จ' });
    } catch (err) {
        await conn.rollback();
        console.error('❌ Create Choice Error:', err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        conn.release();
    }
};

export const getAllChoices = async (req, res) => {
    try {
        const [groups] = await db.query('SELECT * FROM choice_groups');
        const [choices] = await db.query('SELECT * FROM choices');

        // จับคู่ choices ตาม group_id + แปลง available เป็น boolean
        const data = groups.map(group => ({
            ...group,
            choices: choices
                .filter(c => c.group_id === group.id)
                .map(c => ({
                    ...c,
                    available: Boolean(c.available), // 👈 แปลงตรงนี้
                }))
        }));

        res.json(data);
    } catch (err) {
        console.error('❌ Get all choices error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const updateChoiceStatus = async (req, res) => {
    const { id } = req.params;
    const { available } = req.body;

    try {
        const [result] = await db.query(
            'UPDATE choices SET available = ? WHERE id = ?',
            [available ? 1 : 0, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Choice not found' });
        }

        res.json({ message: 'Status updated' });
    } catch (err) {
        console.error('❌ Update choice status error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const deleteChoiceGroup = async (req, res) => {
    const { id } = req.params;
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // ลบ choices ที่อยู่ใน group ก่อน
        await conn.query('DELETE FROM choices WHERE group_id = ?', [id]);

        // ลบ group
        const [result] = await conn.query('DELETE FROM choice_groups WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            await conn.rollback();
            return res.status(404).json({ error: 'Group not found' });
        }

        await conn.commit();
        res.json({ message: 'ลบกลุ่มสำเร็จ' });
    } catch (err) {
        await conn.rollback();
        console.error('❌ ลบกลุ่มล้มเหลว:', err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        conn.release();
    }
};

export const updateChoiceGroup = async (req, res) => {
    const { id } = req.params;
    const { groupName, isRequired, multipleChoice, maxChoices, choices } = req.body;

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // อัปเดตข้อมูลในตาราง choice_groups
        await conn.query(
            `UPDATE choice_groups SET name = ?, is_required = ?, is_multiple = ?, max_choices = ? WHERE id = ?`,
            [groupName, isRequired, multipleChoice, maxChoices, id]
        );

        // ลบ choices เดิมทั้งหมดก่อน แล้วเพิ่มใหม่
        await conn.query(`DELETE FROM choices WHERE group_id = ?`, [id]);

        const insertPromises = choices.map(choice =>
            conn.query(
                `INSERT INTO choices (group_id, label, price_mode, extra_price) VALUES (?, ?, ?, ?)`,
                [id, choice.label, choice.priceMode, choice.extraPrice || 0]
            )
        );

        await Promise.all(insertPromises);
        await conn.commit();

        res.json({ message: 'อัปเดตกลุ่มตัวเลือกสำเร็จ' });
    } catch (err) {
        await conn.rollback();
        console.error('❌ updateChoiceGroup error:', err);
        res.status(500).json({ error: 'Database error' });
    } finally {
        conn.release();
    }
};

// ดึง choice group + choices ของเมนูนี้
export const getChoiceGroupsByMenuId = async (req, res) => {
    const { menuId } = req.params;
    try {
        const [groups] = await db.query(`
    SELECT cg.*, mg.menu_id
    FROM menu_choice_groups mg
    JOIN choice_groups cg ON mg.choice_group_id = cg.id
    WHERE mg.menu_id = ?
    `, [menuId]);

        if (groups.length === 0) return res.json([]);

        const groupIds = groups.map(g => g.id);
        const [choices] = await db.query(`
      SELECT * FROM choices
      WHERE group_id IN (?)
    `, [groupIds]);

        const result = groups.map(group => ({
            ...group,
            choices: choices.filter(c => c.group_id === group.id).map(c => ({
                ...c,
                available: Boolean(c.available)
            }))
        }));

        res.json(result);
    } catch (err) {
        console.error('❌ getChoiceGroupsByMenuId error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

