import express from 'express';
import { getBillById, getPendingBillIdByTableId, getBills } from '../controllers/billsController.js';

const router = express.Router();

router.get('/', getBills);
router.get('/pending/:table_id', getPendingBillIdByTableId);
router.get('/:bill_id', getBillById);

export default router;