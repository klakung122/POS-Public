import db from '../db.js';

export const getTablesByArea = async (req, res) => {
    const { area_id } = req.query;

    try {
        const [rows] = await db.query('SELECT * FROM tables WHERE area_id = ?', [area_id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'ไม่สามารถดึงโต๊ะได้' });
    }
};