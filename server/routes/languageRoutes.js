import express from 'express';
import { getActiveLanguages, deactivateLanguage, getInactiveLanguages, activateLanguage, translateText } from '../controllers/languageController.js';

const router = express.Router();

router.get('/', getActiveLanguages);
router.patch('/:code/deactivate', deactivateLanguage);
router.get('/inactive', getInactiveLanguages);
router.patch('/:code/activate', activateLanguage);
router.post('/translate', translateText);

export default router;