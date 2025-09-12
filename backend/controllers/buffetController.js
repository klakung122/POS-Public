import db from "../db.js";

// สร้างหัวบุฟเฟต์ใหม่
export const createBuffet = async (req, res) => {
    const { name, price } = req.body;
    if (!name || !price) return res.status(400).json({ error: "ข้อมูลไม่ครบ" });
    try {
        const [result] = await db.query(
            "INSERT INTO buffets (name, price) VALUES (?, ?)",
            [name, price]
        );
        res.json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: "Database error", detail: err.message });
    }
};

export const getBuffetList = async (req, res) => {
    const [rows] = await db.query(`
        SELECT b.id, b.name, b.price, 
               COUNT(bmi.id) AS menu_count
        FROM buffets b
        LEFT JOIN buffet_menu_items bmi ON bmi.buffet_id = b.id
        GROUP BY b.id
        ORDER BY b.price DESC
    `);
    res.json(rows);
};


export const deleteBuffet = async (req, res) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "No id" });
    try {
        await db.query("DELETE FROM buffets WHERE id = ?", [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Database error", detail: err.message });
    }
};

export const getBuffetById = async (req, res) => {
    const { id } = req.params;

    try {
        // ดึงชื่อ/ราคา
        const [[buffet]] = await db.query(
            "SELECT id, name, price FROM buffets WHERE id = ?",
            [id]
        );
        if (!buffet) return res.status(404).json({ error: "ไม่พบข้อมูล" });

        // ดึงเมนู + สถานะรวมในบุฟเฟ่ต์
        const [menus] = await db.query(
            "SELECT menu_id, is_buffet_included FROM buffet_menu_items WHERE buffet_id = ?",
            [id]
        );

        // ใส่ใน key ที่ frontend ใช้
        buffet.menu_ids = menus; // ✅ ตอนนี้เป็น array ของ object ไม่ใช่ตัวเลข

        res.json(buffet);
    } catch (err) {
        res.status(500).json({ error: "เกิดข้อผิดพลาด", detail: err.message });
    }
};

export const updateBuffet = async (req, res) => {
    const { id } = req.params;
    const { name, price } = req.body;
    if (!name || price === undefined) return res.status(400).json({ error: "ข้อมูลไม่ครบ" });

    try {
        await db.query(
            "UPDATE buffets SET name = ?, price = ? WHERE id = ?",
            [name, price, id]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Database error", detail: err.message });
    }
};

export const getBuffetMenusByTableId = async (req, res) => {
    const { table_id, lang = 'th' } = req.query;

    const [billRows] = await db.query(
        `SELECT id FROM bill_headers WHERE table_id=? AND status='pending' ORDER BY created_at DESC LIMIT 1`,
        [table_id]
    );
    if (!billRows.length) return res.json([]);

    const bill_id = billRows[0].id;

    const [bfRows] = await db.query(
        `SELECT buffet_id FROM bill_buffets WHERE bill_id=?`,
        [bill_id]
    );
    const buffetIds = bfRows.map(row => row.buffet_id);
    if (!buffetIds.length) return res.json([]);

    const [menuRows] = await db.query(
        `
SELECT *
FROM (
  SELECT 
    bmi.menu_id, 
    bmi.buffet_id, 
    b.name AS buffet_name,
    bmi.is_buffet_included, 
    COALESCE(mt.name, m.name) AS name,
    COALESCE(mt.description, m.description) AS description,
    m.price, 
    m.image_url,
    m.category_id,
    c.name AS category_name,
    ROW_NUMBER() OVER (PARTITION BY bmi.menu_id ORDER BY bmi.is_buffet_included DESC) as rn
  FROM buffet_menu_items bmi
  JOIN menus m ON bmi.menu_id = m.id
  LEFT JOIN menu_translations mt ON mt.menu_id = m.id AND mt.lang_code = ?
  JOIN buffets b ON bmi.buffet_id = b.id
  JOIN menu_categories c ON m.category_id = c.id
  WHERE bmi.buffet_id IN (${buffetIds.map(() => '?').join(',')})
    AND m.is_active = 1
) t
WHERE t.rn = 1
        `,
        [lang, ...buffetIds]
    );

    res.json(menuRows);
};