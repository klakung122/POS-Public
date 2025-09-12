import db from "../db.js";

// เพิ่มเมนูหลายรายการเข้าโปรบุฟเฟต์
export const addBuffetMenuItems = async (req, res) => {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0)
        return res.status(400).json({ error: "ข้อมูลไม่ครบ" });

    const values = items.map(
        item => [item.buffet_id, item.menu_id, item.is_buffet_included ?? 1]
    );
    try {
        await db.query(
            "INSERT INTO buffet_menu_items (buffet_id, menu_id, is_buffet_included) VALUES ?",
            [values]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Database error", detail: err.message });
    }
};

export const addBuffetMenuItemSingle = async (req, res) => {
    const { buffet_id, menu_id, is_buffet_included } = req.body;
    if (!buffet_id || !menu_id) {
        return res.status(400).json({ error: "buffet_id และ menu_id จำเป็นต้องมี" });
    }
    try {
        await db.query(
            `INSERT INTO buffet_menu_items (buffet_id, menu_id, is_buffet_included)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE is_buffet_included = VALUES(is_buffet_included)`,
            [buffet_id, menu_id, is_buffet_included ?? 1]
        );
        res.json({ success: true });
    } catch (err) {
        console.error("❌ BuffetMenuItem error:", err);
        res.status(500).json({ error: "Database error", detail: err.message });
    }
};

export const deleteBuffetMenuItems = async (req, res) => {
    const { buffet_id } = req.params;
    try {
        await db.query(
            "DELETE FROM buffet_menu_items WHERE buffet_id = ?",
            [buffet_id]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Database error", detail: err.message });
    }
};

export const deleteBuffetMenuItem = async (req, res) => {
    const { buffet_id, menu_id } = req.query;
    if (!buffet_id || !menu_id) {
        return res.status(400).json({ error: "buffet_id และ menu_id จำเป็นต้องมี" });
    }
    try {
        await db.query(
            "DELETE FROM buffet_menu_items WHERE buffet_id = ? AND menu_id = ?",
            [buffet_id, menu_id]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Database error", detail: err.message });
    }
};

export const updateBuffetMenuItem = async (req, res) => {
    const { buffet_id, menu_id, is_buffet_included } = req.body;
    if (!buffet_id || !menu_id || typeof is_buffet_included === 'undefined') {
        return res.status(400).json({ error: "buffet_id, menu_id, is_buffet_included จำเป็นต้องมี" });
    }
    try {
        await db.query(
            "UPDATE buffet_menu_items SET is_buffet_included = ? WHERE buffet_id = ? AND menu_id = ?",
            [is_buffet_included, buffet_id, menu_id]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Database error", detail: err.message });
    }
};
