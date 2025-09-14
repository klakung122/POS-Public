// controllers/languageController.js
import db from "../db.js";
import axios from "axios";

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

export const getActiveLanguages = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT code, name FROM languages WHERE is_active = 1 ORDER BY id"
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const deactivateLanguage = async (req, res) => {
    const { code } = req.params;
    try {
        await db.query("UPDATE languages SET is_active = 0 WHERE code = ?", [code]);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const getInactiveLanguages = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT code, name FROM languages WHERE is_active = 0 ORDER BY id"
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const activateLanguage = async (req, res) => {
    const { code } = req.params;
    try {
        const [result] = await db.query(
            "UPDATE languages SET is_active = 1 WHERE code = ?",
            [code]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Language not found' });
        }
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const translateText = async (req, res) => {
    try {
        let { text, target, to, from } = req.body || {};
        target = target || to;
        from = from && from !== 'auto' ? from : undefined;

        if (!target || typeof target !== 'string') {
            return res.status(400).json({ error: 'Missing target language (target/to)' });
        }
        if (!text || typeof text !== 'string' || !text.trim()) {
            return res.status(400).json({ error: 'Missing text' });
        }
        if (!GOOGLE_API_KEY) {
            return res.status(500).json({ error: 'GOOGLE_API_KEY not set' });
        }

        const resp = await axios.post(
            'https://translation.googleapis.com/language/translate/v2',
            null,
            {
                params: {
                    key: GOOGLE_API_KEY,
                    q: text,
                    target,
                    source: from,          // undefined = auto
                    format: 'text',
                },
                timeout: 10000,
            }
        );

        const translation = resp.data?.data?.translations?.[0]?.translatedText;
        if (!translation) {
            return res.status(502).json({ error: 'Empty translation from Google' });
        }

        res.json({ translation });
    } catch (err) {
        console.error('❌ Translate error:', err.response?.status, err.response?.data || err.message || err);
        const status = err.response?.status;
        res.status(status && status >= 400 && status < 600 ? status : 500)
            .json({ error: 'Translate failed', detail: err.response?.data || err.message });
    }
};