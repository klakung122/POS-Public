import db from '../db.js';

export const getBuffetStatus = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT status FROM settings WHERE name = 'is_buffet_enabled' LIMIT 1"
        );
        if (rows.length === 0) {
            return res.json({ status: 0 }); // default ปิด
        }
        res.json({ status: rows[0].status });
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
};

export const updateBuffetStatus = async (req, res) => {
    const { status } = req.body;
    if (typeof status !== "number") return res.status(400).json({ error: "Bad request" });
    try {
        // ถ้ามี row แล้วให้ update ถ้ายังไม่มี insert ใหม่ (กันโดนลบ)
        await db.query(
            `INSERT INTO settings (name, status) VALUES ('is_buffet_enabled', ?)
      ON DUPLICATE KEY UPDATE status = ?`,
            [status, status]
        );
        res.json({ success: true, status });
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
};

const getSetting = async (name) => {
    const [rows] = await db.query(
        'SELECT status, value, mode FROM settings WHERE name = ? LIMIT 1',
        [name]
    );
    return rows[0] || { status: 0, value: null, mode: null };
};

const saveSetting = async (name, status, value = null) => {
    await db.query(
        `INSERT INTO settings (name, status, value)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE status = VALUES(status), value = VALUES(value)`,
        [name, status, value]
    );
};

export const getVatStatus = async (req, res) => {
    try {
        const setting = await getSetting("vat_percent");
        res.json(setting);
    } catch (err) {
        res.status(500).json({ error: "ไม่สามารถโหลด VAT ได้" });
    }
};

export const updateVatStatus = async (req, res) => {
    const { status, value, mode } = req.body;

    if (typeof status !== "number" || typeof value !== "number" || !['include', 'exclude'].includes(mode)) {
        return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง" });
    }

    await db.query(`
    INSERT INTO settings (name, status, value, mode)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      status = VALUES(status),
      value = VALUES(value),
      mode = VALUES(mode)
  `, ['vat_percent', status, value, mode]);

    res.json({ success: true });
};

export const getSvcStatus = async (req, res) => {
    try {
        const setting = await getSetting("service_charge_percent");
        res.json(setting);
    } catch (err) {
        res.status(500).json({ error: "ไม่สามารถโหลดค่าบริการได้" });
    }
};

export const updateSvcStatus = async (req, res) => {
    const { status, value } = req.body;
    if (typeof status !== "number" || typeof value !== "number") {
        return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง" });
    }

    try {
        await saveSetting("service_charge_percent", status, value);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "อัปเดตค่าบริการล้มเหลว" });
    }
};

export const getRoundingMode = async (req, res) => {
    try {
        const setting = await getSetting("rounding_mode");
        res.json(setting);
    } catch (err) {
        res.status(500).json({ error: "ไม่สามารถโหลดโหมดการปัดเศษได้" });
    }
};

export const updateRoundingMode = async (req, res) => {
    const { status, mode } = req.body;

    const allowedModes = ['none', 'nearest', 'up', 'down'];
    if (typeof status !== 'number' || !allowedModes.includes(mode)) {
        return res.status(400).json({ error: 'ข้อมูลไม่ถูกต้อง' });
    }

    try {
        await db.query(`
      INSERT INTO settings (name, status, mode)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE
        status = VALUES(status),
        mode = VALUES(mode)
    `, ['rounding_mode', status, mode]);

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'อัปเดตโหมดการปัดเศษล้มเหลว' });
    }
};