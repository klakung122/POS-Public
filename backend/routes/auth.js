import bcrypt from 'bcrypt';
import express from 'express';
import db from '../db.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

function setAuthCookie(res, token) {
    res.cookie('pos_token', token, {
        httpOnly: true,
        secure: false,       // 🔒 โปรดตั้ง true บนโปรดักชัน (ต้องเป็น HTTPS)
        sameSite: 'lax',     // ถ้าข้ามโดเมนจริงๆ ใช้ 'none' + ต้อง secure:true
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 วัน
        path: '/',
    });
}

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const sql = `
      SELECT users.id, users.username, users.name, users.password, roles.name AS role
      FROM users
      LEFT JOIN roles ON users.role_id = roles.id
      WHERE users.username = ?
    `;
        const [results] = await db.query(sql, [username]);
        if (!results.length) return res.status(401).json({ message: 'Invalid username or password' });

        const user = results[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: 'Invalid username or password' });

        // สร้าง JWT ฝังข้อมูลที่จำเป็น
        const token = jwt.sign(
            { uid: user.id, role: user.role, uname: user.username },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        setAuthCookie(res, token);
        // ส่ง profile แบบไม่ละเอียดก็พอ (หรือจะไม่ส่งก็ได้ ให้ /me เป็นคนบอก)
        res.json({ ok: true, message: 'Login success', user: { id: user.id, username: user.username, name: user.name, role: user.role } });
    } catch (err) {
        console.error('❌ Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

function auth(req, res, next) {
    const token = req.cookies?.pos_token;
    if (!token) return res.status(401).json({ error: 'unauthenticated' });
    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({ error: 'invalid token' });
    }
}

router.get('/me', auth, async (req, res) => {
    try {
        const sql = `
      SELECT u.id, u.username, u.name, r.name AS role
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
      LIMIT 1
    `;
        const [rows] = await db.query(sql, [req.user.uid]);

        if (!rows.length) {
            // token ยังอยู่ แต่ user ใน DB ถูกลบ/เปลี่ยน → เคลียร์สถานะ
            return res.status(401).json({ error: 'user not found' });
        }

        const u = rows[0];
        return res.json({
            ok: true,
            user: {
                id: u.id,
                username: u.username,
                name: u.name,
                role: u.role || 'User', // กัน null
            },
        });
    } catch (e) {
        console.error('[GET /me] error:', e);
        return res.status(500).json({ error: 'server error' });
    }
});

router.get('/session', (req, res) => {
    const token = req.cookies?.pos_token;
    if (!token) return res.json({ authenticated: false });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        return res.json({
            authenticated: true,
            user: {
                id: decoded.uid,
                username: decoded.uname,
                role: decoded.role,
            }
        });
    } catch {
        return res.json({ authenticated: false });
    }
});

router.post('/logout', (req, res) => {
    res.clearCookie('pos_token', { path: '/' });
    res.json({ ok: true });
});

export default router;