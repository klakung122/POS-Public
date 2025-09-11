import express from 'express';
import { createAreaWithTables, getAllAreasWithTableCount, deleteArea, updateArea } from '../controllers/areaController.js';

const router = express.Router();

router.post('/areas-with-tables', createAreaWithTables);
router.get('/areas', getAllAreasWithTableCount);
router.delete('/areas/:id', deleteArea);
router.put('/areas/:id', updateArea);

export default router;