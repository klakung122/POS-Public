import express from 'express';
import { getBillById, getPendingBillIdByTableId, getBills, getBillsChart, getBillsPieChart } from '../controllers/billsController.js';

const router = express.Router();

router.get('/', getBills);
router.get('/chart', getBillsChart);
router.get('/piechart', getBillsPieChart);
router.get('/pending/:table_id', getPendingBillIdByTableId);
router.get('/:bill_id', getBillById);
export default router;