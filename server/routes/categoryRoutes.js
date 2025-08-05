import express from 'express';
import db from '../db.js';
import {
    createCategory,
    getAllCategories,
    deleteCategory,
    updateCategory,
    updateSortOrder,
    getCategoryTranslations
} from '../controllers/categoryController.js';

const router = express.Router();

router.post('/', createCategory);

router.get('/:id/translations', getCategoryTranslations);
router.get('/', getAllCategories);

router.delete('/:id', deleteCategory);

router.put('/sort', updateSortOrder);

router.put('/:id', updateCategory);

export default router;