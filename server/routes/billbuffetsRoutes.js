import express from "express";
import { getBillBuffetsByTableId } from "../controllers/billbuffetsController.js";
const router = express.Router();

router.get('/', getBillBuffetsByTableId);

export default router;