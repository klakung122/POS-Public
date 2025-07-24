import express from "express";
import { addBuffetMenuItems, deleteBuffetMenuItems, deleteBuffetMenuItem } from "../controllers/buffetMenuItemsController.js";
const router = express.Router();

router.post("/", addBuffetMenuItems);
router.delete("/:buffet_id", deleteBuffetMenuItems);
router.delete('/', deleteBuffetMenuItem);

export default router;
