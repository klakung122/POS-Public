import express from 'express';
import { getTablesByArea } from '../controllers/tableController.js';

const router = express.Router();

router.get('/tables', getTablesByArea);

export default router;