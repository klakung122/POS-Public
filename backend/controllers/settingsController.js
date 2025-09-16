import db from '../db.js';
import path from 'path';
import { promises as fs } from 'fs';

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

    // ตรงนี้เพิ่มการแปลง value เป็น number
    const numberValue = Number(value);

    if (
        typeof status !== "number" ||
        isNaN(numberValue) ||
        !['include', 'exclude'].includes(mode)
    ) {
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
    const numberValue = Number(value);
    if (typeof status !== "number" || isNaN(numberValue)) {
        return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง" });
    }

    // ตอน save ใช้ value ได้เลย หรือจะใช้ numberValue ก็ได้
    await saveSetting("service_charge_percent", status, value);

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

export const getRestaurantInfo = async (req, res) => {
    const keys = ['restaurant_name', 'restaurant_phone', 'restaurant_company', 'restaurant_address'];
    const [rows] = await db.query(
        'SELECT name, value FROM settings WHERE name IN (?, ?, ?, ?)', keys
    );
    // Map to object
    const map = Object.fromEntries(rows.map(row => [
        row.name.replace('restaurant_', ''), row.value
    ]));
    res.json({
        name: map.name || '',
        phone: map.phone || '',
        company: map.company || '',
        address: map.address || '',
    });
};

export const updateRestaurantInfo = async (req, res) => {
    const { field, value } = req.body;
    const allowed = ['name', 'phone', 'company', 'address'];
    if (!allowed.includes(field)) return res.status(400).json({ error: 'Invalid field' });
    await db.query(
        'INSERT INTO settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)',
        [`restaurant_${field}`, value]
    );

    const io = req.app.get('io');
    io.emit('restaurant_info_updated');
    res.json({ success: true });
};

export const uploadLogo = async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'ไม่ได้อัปโหลดไฟล์' });

    const fileUrl = `/uploads/logo/${req.file.filename}`;
    try {
        const [rows] = await db.query("SELECT value FROM settings WHERE name='logo'");
        const oldLogo = rows[0]?.value;
        if (oldLogo && oldLogo !== fileUrl) {
            // สำคัญ! ตรวจสอบ path
            const oldLogoPath = path.join(process.cwd(), oldLogo.replace(/^\/+/, ''));
            console.log('Try remove:', oldLogoPath);
            try {
                await fs.unlink(oldLogoPath);
                console.log('File removed:', oldLogoPath);
            } catch (err) {
                console.error('Unlink error:', err.code, oldLogoPath);
            }
        }
        await db.query(
            `INSERT INTO settings (name, value, status) VALUES (?, ?, 1)
             ON DUPLICATE KEY UPDATE value=VALUES(value), status=1`,
            ['logo', fileUrl]
        );

        const io = req.app.get('io');
        io.emit('logo_updated');
        res.json({ success: true, url: fileUrl });
    } catch (err) {
        res.status(500).json({ error: 'Database error', detail: err.message });
    }
};

function normalizeUploadPath(raw) {
    if (!raw) return null;
    try {
        // ถ้ามาเป็น absolute URL → ดึง path + query ออกมา
        if (raw.startsWith('http://') || raw.startsWith('https://')) {
            const u = new URL(raw);
            return `${u.pathname}${u.search || ''}`;
        }
    } catch (_) { }
    // ถ้าเป็น path อยู่แล้ว (เช่น /uploads/logo/logo.png) → ใช้เลย
    return raw.startsWith('/') ? raw : `/${raw}`;
}

function toHttpsAbsolute(req, path) {
    if (!path) return null;
    // ถ้าอยู่หลัง proxy + ใช้ TLS อยู่แล้ว ก็ให้ https ตลอดไป เพื่อกัน Mixed Content
    const host = req.get('host');
    const base = `https://${host}`;
    return `${base}${path}`;
}

export const getLogo = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT value, status FROM settings WHERE name='logo'"
        );
        const logo = rows?.[0];

        if (!logo?.value || logo.status != 1) {
            return res.json({ url: null, status: 0 });
        }

        const path = normalizeUploadPath(logo.value);     // ทำให้เป็น /uploads/... เสมอ
        const url = toHttpsAbsolute(req, path);          // แปลงเป็น https://<host>/uploads/...

        return res.json({ url, status: Number(logo.status) || 0 });
    } catch (err) {
        return res.status(500).json({ error: 'Database error', detail: err.message });
    }
};

export const deleteLogo = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT value FROM settings WHERE name='logo'");
        const logoPath = rows[0]?.value;
        if (!logoPath) return res.status(404).json({ error: 'No logo uploaded' });

        const filePath = path.join(process.cwd(), logoPath.replace(/^\//, ''));
        try {
            await fs.unlink(filePath);
        } catch (err) {
            // อาจใส่ log err ไว้ดู debug
            // console.error('ลบไฟล์ไม่สำเร็จ', err); 
        }

        await db.query("UPDATE settings SET value = NULL, status = 0 WHERE name='logo'");

        const io = req.app.get('io');
        io.emit('logo_updated');
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Database error', detail: err.message });
    }
};

export const getMultiLangMode = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT status FROM settings WHERE name = 'multilang_mode' LIMIT 1"
        );
        if (rows.length === 0) {
            // ยังไม่มีใน db สร้างใหม่ status = 0
            await db.query(
                "INSERT INTO settings (name, value, status) VALUES ('multilang_mode', '', 0)"
            );
            return res.json({ status: 0 });
        }
        return res.json({ status: rows[0].status });
    } catch (err) {
        res.status(500).json({ error: 'Server error', detail: err.message });
    }
};

export const updateMultiLangMode = async (req, res) => {
    try {
        let { status } = req.body;
        status = Number(status);
        if (status !== 0 && status !== 1) {
            return res.status(400).json({ error: 'status must be 0 or 1' });
        }
        await db.query(
            `INSERT INTO settings (name, value, status) VALUES ('multilang_mode', '', ?)
             ON DUPLICATE KEY UPDATE status=VALUES(status)`,
            [status]
        );
        res.json({ success: true, status });
    } catch (err) {
        res.status(500).json({ error: 'Server error', detail: err.message });
    }
};