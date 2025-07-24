import express from "express";
import { createBuffet, getBuffetList, deleteBuffet, getBuffetById, updateBuffet } from "../controllers/buffetController.js";
const router = express.Router();

router.post("/", createBuffet);
router.get("/", getBuffetList);
router.delete("/:id", deleteBuffet);
router.get("/:id", getBuffetById);
router.put("/:id", updateBuffet);

export default router;
