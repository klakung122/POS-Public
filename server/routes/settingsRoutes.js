import express from "express";
import { getBuffetStatus, updateBuffetStatus } from "../controllers/settingsController.js";

const router = express.Router();

router.get("/buffet", getBuffetStatus);
router.post("/buffet", updateBuffetStatus);

export default router;