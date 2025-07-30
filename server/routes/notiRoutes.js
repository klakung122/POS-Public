import express from "express";
import { createNotification, getNotifications, getNotificationStat, deleteNotification } from "../controllers/notiController.js";
const router = express.Router();

router.post("/", createNotification);
router.get("/", getNotifications);
router.get('/stat', getNotificationStat);
router.delete('/:id', deleteNotification);

export default router;