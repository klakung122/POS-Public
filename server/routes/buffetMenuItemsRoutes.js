import express from "express";
import { addBuffetMenuItems, deleteBuffetMenuItems, deleteBuffetMenuItem, updateBuffetMenuItem, addBuffetMenuItemSingle } from "../controllers/buffetMenuItemsController.js";
const router = express.Router();

router.post("/", addBuffetMenuItems);
router.post('/single', addBuffetMenuItemSingle);
router.delete("/:buffet_id", deleteBuffetMenuItems);
router.delete('/', deleteBuffetMenuItem);
router.put('/', updateBuffetMenuItem);

export default router;
