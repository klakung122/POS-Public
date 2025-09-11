import express from "express";
import { createBuffet, getBuffetList, deleteBuffet, getBuffetById, updateBuffet, getBuffetMenusByTableId } from "../controllers/buffetController.js";
const router = express.Router();

router.post("/", createBuffet);
router.get("/", getBuffetList);
router.get("/menus", getBuffetMenusByTableId);
router.get("/:id", getBuffetById);
router.delete("/:id", deleteBuffet);
router.put("/:id", updateBuffet);

export default router;
