import express from 'express';
import { createOrderFromCart, getCurrentOrderByTable } from '../controllers/ordersController.js';

const router = express.Router();

router.post('/create', createOrderFromCart);
router.get('/current', getCurrentOrderByTable);

export default router;