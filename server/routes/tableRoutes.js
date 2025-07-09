import express from 'express';
import { getTablesByArea, openTable, closeTable, getTableByToken } from '../controllers/tableController.js';

const router = express.Router();

router.get('/tables', getTablesByArea);
router.post('/tables/open', openTable);
router.post('/tables/close', closeTable);
router.get('/table-by-token', getTableByToken);

export default router;