import db from "../db.js";
import { Translate } from '@google-cloud/translate/build/src/v2/index.js';
import dotenv from 'dotenv';
dotenv.config();

const translate = new Translate({
    key: process.env.GOOGLE_API_KEY
});

export const getActiveLanguages = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT code, name FROM languages WHERE is_active = 1 ORDER BY id"
        );
        res.json(rows); // ส่ง array เช่น [{ code: 'th', name: 'ไทย' }, ...]
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
};

export const deactivateLanguage = async (req, res) => {
    const { code } = req.params;
    try {
        await db.query(
            "UPDATE languages SET is_active = 0 WHERE code = ?",
            [code]
        );
        res.json({ success: true });
    } catch (err) {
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
    const { text, target } = req.body;
    if (!text || !target) {
        return res.status(400).json({ error: 'Missing text or target language' });
    }
    try {
        const [translation] = await translate.translate(text, target);
        res.json({ translation });
    } catch (err) {
        console.error('❌ Translate error:', err);
        res.status(500).json({ error: 'Translate failed' });
    }
};