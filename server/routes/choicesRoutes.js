import express from 'express';
import {
    createChoiceGroup,
    getAllChoices,
    getChoiceGroupsByMenuId,
    updateChoiceStatus,
    deleteChoiceGroup,
    updateChoiceGroup,
    getChoiceGroupWithTranslations
} from '../controllers/choiceController.js';

const router = express.Router();

router.post('/', createChoiceGroup);

router.get('/', getAllChoices);

router.get('/:menuId', getChoiceGroupsByMenuId);

router.get('/:groupId/translations', getChoiceGroupWithTranslations);

router.patch('/:id/status', updateChoiceStatus);

router.delete('/:id', deleteChoiceGroup);

router.put('/:id', updateChoiceGroup);

export default router;
