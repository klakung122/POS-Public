import express from 'express';
import upload from '../config/multer.js';
import { createMenu, getMenus, toggleMenuStatus } from '../controllers/menuController.js';
import multer from 'multer';

const router = express.Router();

router.post(
    '/',
    (req, res, next) => {
        upload.single('image')(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                // 🎯 ตรวจจับไฟล์ไม่ตรงประเภท หรือเกินขนาด
                return res.status(400).json({ error: 'กรุณาอัปโหลดเฉพาะไฟล์รูปภาพ (JPG, PNG) ขนาดไม่เกิน 5MB' });
            } else if (err) {
                // อื่นๆ เช่น fileFilter โยน error
                return res.status(400).json({ error: err.message });
            }
            next(); // ✅ ไปต่อ
        });
    },
    createMenu
);

router.get('/', getMenus);
router.patch('/:id/toggle', toggleMenuStatus);

export default router;