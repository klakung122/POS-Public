import db from "../db.js";

// เพิ่มเมนูหลายรายการเข้าโปรบุฟเฟต์
export const addBuffetMenuItems = async (req, res) => {
    const { buffet_id, menu_ids } = req.body;
    if (!buffet_id || !Array.isArray(menu_ids) || menu_ids.length === 0)
        return res.status(400).json({ error: "ข้อมูลไม่ครบ" });

    const values = menu_ids.map(menuId => [buffet_id, menuId, 1]);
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
