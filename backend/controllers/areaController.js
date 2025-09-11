import db from '../db.js';

export const createAreaWithTables = async (req, res) => {
    const { areaName, tableCount, tablePrefix } = req.body;

    if (!areaName || !tableCount) {
        return res.status(400).json({ error: 'กรุณาระบุชื่อพื้นที่และจำนวนโต๊ะ' });
    }

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // เพิ่มพื้นที่
        const [areaResult] = await conn.query(
            'INSERT INTO areas (name) VALUES (?)',
            [areaName.trim()]
        );
        const areaId = areaResult.insertId;

        // เพิ่มโต๊ะ
        const prefix = (tablePrefix || 'T').trim();
        const insertPromises = [];

        for (let i = 1; i <= parseInt(tableCount); i++) {
            const tableName = `${prefix}${i}`;
            insertPromises.push(
                conn.query(
                    'INSERT INTO tables (table_name, area_id) VALUES (?, ?)',
                    [tableName, areaId]
                )
            );
        }

        await Promise.all(insertPromises);
        await conn.commit();
        res.status(201).json({ message: 'เพิ่มพื้นที่และโต๊ะสำเร็จ' });

    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการเพิ่มข้อมูล' });
    } finally {
        conn.release();
    }
};

export const getAllAreasWithTableCount = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                a.id,
                a.name,
                COUNT(t.id) AS table_count
            FROM areas a
            LEFT JOIN tables t ON t.area_id = a.id
            GROUP BY a.id, a.name
            ORDER BY a.id DESC
        `);

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลพื้นที่ได้' });
    }
};

export const deleteArea = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM areas WHERE id = ?', [id]);
        res.json({ message: 'ลบสำเร็จ' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'ลบไม่สำเร็จ' });
    }
};

export const updateArea = async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;

    try {
        await db.query('UPDATE areas SET name = ? WHERE id = ?', [name, id]);
        res.json({ message: 'อัปเดตชื่อพื้นที่สำเร็จ' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'อัปเดตไม่สำเร็จ' });
    }
};