import express from 'express';
import { getBillById, getPendingBillIdByTableId } from '../controllers/billsController.js';

const router = express.Router();

router.get('/pending/:table_id', getPendingBillIdByTableId);
router.get('/:bill_id', getBillById);

export default router;