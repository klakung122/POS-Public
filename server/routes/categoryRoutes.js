import express from 'express';
import db from '../db.js';
import {
    createCategory,
    getAllCategories,
    deleteCategory,
    updateCategory,
    updateSortOrder,
    getCategoryWithTranslations
} from '../controllers/categoryController.js';

const router = express.Router();

router.post('/', createCategory);

router.get('/', getAllCategories);

router.get('/:id', getCategoryWithTranslations);

router.delete('/:id', deleteCategory);

router.put('/sort', updateSortOrder);

router.put('/:id', updateCategory);

export default router;