import db from '../db.js';

export const createChoiceGroup = async (req, res) => {
    const { groupName, groupTranslations = {}, isRequired, multipleChoice, maxChoices, choices = [] } = req.body;

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // 1. Insert group
        const [groupResult] = await conn.query(
            `INSERT INTO choice_groups (name, is_required, is_multiple, max_choices) VALUES (?, ?, ?, ?)`,
            [groupName, isRequired, multipleChoice, maxChoices]
        );
        const groupId = groupResult.insertId;

        // 2. Insert group translations
        const groupTranslationPromises = Object.entries(groupTranslations)
            .filter(([lang, val]) => val && val.trim() !== '')
            .map(([lang, val]) =>
                conn.query(
                    `INSERT INTO choice_group_translations (group_id, lang_code, name) VALUES (?, ?, ?)`,
                    [groupId, lang, val]
                )
            );
        await Promise.all(groupTranslationPromises);

        // 3. Insert choices
        const choiceIds = [];
        for (const choice of choices) {
            const [choiceResult] = await conn.query(
                `INSERT INTO choices (group_id, label, price_mode, extra_price) VALUES (?, ?, ?, ?)`,
                [groupId, choice.label, choice.priceMode, choice.extraPrice || 0]
            );
            choiceIds.push({ id: choiceResult.insertId, translations: choice.translations });
        }

        // 4. Insert choice translations
        const choiceTranslationPromises = [];
        for (let i = 0; i < choices.length; i++) {
            const translations = choices[i].translations || {};
            const choiceId = choiceIds[i].id;
            Object.entries(translations)
                .filter(([lang, val]) => val && val.trim() !== '')
                .forEach(([lang, val]) => {
                    choiceTranslationPromises.push(
                        conn.query(
                            `INSERT INTO choice_translations (choice_id, lang_code, label) VALUES (?, ?, ?)`,
                            [choiceId, lang, val]
                        )
                    );
                });
        }
        await Promise.all(choiceTranslationPromises);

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

export const getChoiceGroupWithTranslations = async (req, res) => {
    const groupId = req.params.groupId;

    // ดึง group + translate
    const [groupRows] = await db.query(`
        SELECT g.id, g.name,
          gt.lang_code, gt.name as trans_name
        FROM choice_groups g
        LEFT JOIN choice_group_translations gt ON g.id = gt.group_id
        WHERE g.id = ?
    `, [groupId]);

    if (!groupRows.length) return res.status(404).json({ error: "ไม่พบกลุ่มตัวเลือก" });

    // เอา group ไทยและ translate มารวม object
    const groupName = groupRows[0].name;
    const groupTranslations = {};
    groupRows.forEach(r => {
        if (r.lang_code) groupTranslations[r.lang_code] = r.trans_name;
    });

    // ดึง choices + translate
    const [choiceRows] = await db.query(`
        SELECT c.id, c.label, c.price_mode, c.extra_price,
            ct.lang_code, ct.label as trans_label
        FROM choices c
        LEFT JOIN choice_translations ct ON c.id = ct.choice_id
        WHERE c.group_id = ?
        ORDER BY c.id
    `, [groupId]);

    // แปลง choice ให้อยู่ในรูปแบบ { id, label, priceMode, extraPrice, translations }
    const choiceMap = {};
    choiceRows.forEach(row => {
        if (!choiceMap[row.id]) {
            choiceMap[row.id] = {
                id: row.id,
                label: row.label,
                priceMode: row.price_mode,
                extraPrice: row.extra_price,
                translations: {}
            };
        }
        if (row.lang_code) {
            choiceMap[row.id].translations[row.lang_code] = row.trans_label;
        }
    });

    res.json({
        id: groupId,
        name: groupName,
        translations: groupTranslations,
        choices: Object.values(choiceMap)
    });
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
    const { groupName, groupTranslations, isRequired, multipleChoice, maxChoices, choices } = req.body;

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // อัปเดตข้อมูลในตาราง choice_groups
        await conn.query(
            `UPDATE choice_groups SET name = ?, is_required = ?, is_multiple = ?, max_choices = ? WHERE id = ?`,
            [groupName, isRequired, multipleChoice, maxChoices, id]
        );

        // ดึง choice_id เก่าทั้งหมด เพื่อลบ translations
        const [oldChoices] = await conn.query(`SELECT id FROM choices WHERE group_id = ?`, [id]);
        const oldChoiceIds = oldChoices.map(c => c.id);

        // ลบ translations เดิมทั้งหมดของ choices
        if (oldChoiceIds.length > 0) {
            await conn.query(
                `DELETE FROM choice_translations WHERE choice_id IN (${oldChoiceIds.map(() => '?').join(',')})`,
                oldChoiceIds
            );
        }

        // ลบ choices เดิมทั้งหมดก่อน แล้วเพิ่มใหม่
        await conn.query(`DELETE FROM choices WHERE group_id = ?`, [id]);

        // ลบ group translations เก่า
        await conn.query(`DELETE FROM choice_group_translations WHERE group_id = ?`, [id]);

        // เพิ่ม group translations ใหม่
        if (groupTranslations && typeof groupTranslations === 'object') {
            for (const [lang, name] of Object.entries(groupTranslations)) {
                await conn.query(
                    `INSERT INTO choice_group_translations (group_id, lang_code, name) VALUES (?, ?, ?)`,
                    [id, lang, name]
                );
            }
        }

        // เพิ่ม choices และ translations ใหม่
        for (const choice of choices) {
            const [result] = await conn.query(
                `INSERT INTO choices (group_id, label, price_mode, extra_price) VALUES (?, ?, ?, ?)`,
                [id, choice.label, choice.priceMode, choice.extraPrice || 0]
            );
            const choiceId = result.insertId;
            if (choice.translations && typeof choice.translations === 'object') {
                for (const [lang, labelTrans] of Object.entries(choice.translations)) {
                    await conn.query(
                        `INSERT INTO choice_translations (choice_id, lang_code, label) VALUES (?, ?, ?)`,
                        [choiceId, lang, labelTrans]
                    );
                }
            }
        }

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
    const { lang = 'th' } = req.query;

    try {
        // 1. ดึงกลุ่ม
        const [groups] = await db.query(`
            SELECT 
                cg.*,
                mg.menu_id,
                COALESCE(cgt.name, cg.name) AS name
            FROM menu_choice_groups mg
            JOIN choice_groups cg ON mg.choice_group_id = cg.id
            LEFT JOIN choice_group_translations cgt ON cgt.group_id = cg.id AND cgt.lang_code = ?
            WHERE mg.menu_id = ?
        `, [lang, menuId]);

        if (groups.length === 0) return res.json([]);

        const groupIds = groups.map(g => g.id);

        // 2. ดึง choices ในกลุ่ม พร้อม label ภาษา
        let choices = [];
        if (groupIds.length) {
            // *** ต้อง join ทีละกลุ่ม ***
            [choices] = await db.query(`
                SELECT 
                    c.*,
                    COALESCE(ct.label, c.label) AS label
                FROM choices c
                LEFT JOIN choice_translations ct ON ct.choice_id = c.id AND ct.lang_code = ?
                WHERE c.group_id IN (?)
            `, [lang, groupIds]);
        }

        // 3. Map กลับไปใส่ choices ในแต่ละ group
        const result = groups.map(group => ({
            ...group,
            choices: choices
                .filter(c => c.group_id === group.id)
                .map(c => ({
                    ...c,
                    available: Boolean(c.available),
                    label: c.label
                }))
        }));

        res.json(result);
    } catch (err) {
        console.error('❌ getChoiceGroupsByMenuId error:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

