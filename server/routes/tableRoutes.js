import express from 'express';
import { getTablesByArea, openTable, closeTable, getTableByToken, moveTable, getOrderToken, getTableStats } from '../controllers/tableController.js';

const router = express.Router();

router.get('/tables', getTablesByArea);
router.get('/tables/stats', getTableStats);
router.post('/tables/open', openTable);
router.post('/tables/close', closeTable);
router.get('/table-by-token', getTableByToken);
router.post('/tables/move', moveTable);
router.get('/tables/:id/order_token', getOrderToken);

export default router;