import express from "express";
import { addBuffetMenuItems, deleteBuffetMenuItems } from "../controllers/buffetMenuItemsController.js";
const router = express.Router();

router.post("/", addBuffetMenuItems);
router.delete("/:buffet_id", deleteBuffetMenuItems);

export default router;
