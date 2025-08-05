import express from "express";
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { getBuffetStatus, getSvcStatus, getVatStatus, getRoundingMode, getRestaurantInfo, getLogo, getMultiLangMode, updateBuffetStatus, updateSvcStatus, updateVatStatus, updateRoundingMode, updateRestaurantInfo, uploadLogo, updateMultiLangMode, deleteLogo } from "../controllers/settingsController.js";

const router = express.Router();

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = 'uploads/logo';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        cb(null, 'logo' + ext); // overwrite every time
    }
});
const upload = multer({ storage });

router.get("/buffet", getBuffetStatus);
router.get("/svc", getSvcStatus);
router.get("/vat", getVatStatus);
router.get("/rounding", getRoundingMode);
router.get("/restaurant-info", getRestaurantInfo);
router.get('/multilang_mode', getMultiLangMode);
router.post("/restaurant-info", updateRestaurantInfo);
router.post("/rounding", updateRoundingMode);
router.post("/svc", updateSvcStatus);
router.post("/vat", updateVatStatus);
router.post("/buffet", updateBuffetStatus);
router.put('/multilang_mode', updateMultiLangMode);

router.post('/logo', upload.single('logo'), uploadLogo);
router.get('/logo', getLogo);
router.delete('/logo', deleteLogo);

export default router;