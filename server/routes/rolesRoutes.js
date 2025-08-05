import express from 'express';
import { getRoles, addRole, deleteRole, editRole } from '../controllers/rolesController.js';

const router = express.Router();

router.get('/', getRoles);
router.post('/', addRole);
router.put('/:id', editRole);
router.delete('/:id', deleteRole);

export default router;