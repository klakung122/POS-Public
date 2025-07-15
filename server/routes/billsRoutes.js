import express from 'express';
import { generateBill } from '../controllers/billsController.js';

const router = express.Router();

router.post('/generate', generateBill);

export default router;