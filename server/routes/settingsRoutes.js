import express from "express";
import { getBuffetStatus, getSvcStatus, getVatStatus, getRoundingMode, updateBuffetStatus, updateSvcStatus, updateVatStatus, updateRoundingMode } from "../controllers/settingsController.js";

const router = express.Router();

router.get("/buffet", getBuffetStatus);
router.get("/svc", getSvcStatus);
router.get("/vat", getVatStatus);
router.get("/rounding", getRoundingMode);

router.post("/rounding", updateRoundingMode);
router.post("/svc", updateSvcStatus);
router.post("/vat", updateVatStatus);
router.post("/buffet", updateBuffetStatus);

export default router;