import express from 'express';
import upload from '../config/multer.js';
import { createMenu, getMenus, toggleMenuStatus, getMenuChoices, updateMenu, deleteMenu, getMenuStats, getMenuBuffets, getMenusByCustomer, getMenuWithTranslations } from '../controllers/menuController.js';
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

router.put(
    '/:id',
    (req, res, next) => {
        upload.single('image')(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                return res.status(400).json({ error: 'กรุณาอัปโหลดเฉพาะไฟล์รูปภาพ (JPG, PNG) ขนาดไม่เกิน 5MB' });
            } else if (err) {
                return res.status(400).json({ error: err.message });
            }
            next(); // ✅ ไปต่อ
        });
    },
    updateMenu
);

router.get('/:id/buffets', getMenuBuffets);
router.get('/stats', getMenuStats);
router.get('/', getMenus);
router.get('/customer', getMenusByCustomer);
router.get('/:id', getMenuWithTranslations);
router.get('/:id/choices', getMenuChoices);
router.patch('/:id/toggle', toggleMenuStatus);
router.delete('/:id', deleteMenu);

export default router;