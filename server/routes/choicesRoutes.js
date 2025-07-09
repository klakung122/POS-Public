import express from 'express';
import { createChoiceGroup } from '../controllers/choiceController.js';
import { getAllChoices } from '../controllers/choiceController.js';
import { updateChoiceStatus } from '../controllers/choiceController.js';
import { deleteChoiceGroup } from '../controllers/choiceController.js';
import { updateChoiceGroup, getChoiceGroupsByMenuId } from '../controllers/choiceController.js';

const router = express.Router();

router.post('/', createChoiceGroup);

router.get('/', getAllChoices);

router.get('/:menuId', getChoiceGroupsByMenuId);

router.patch('/:id/status', updateChoiceStatus);

router.delete('/:id', deleteChoiceGroup);

router.put('/:id', updateChoiceGroup);

export default router;
