import express from 'express';
import { createOrderFromCart, getCurrentOrderByTable, getAllPendingOrders, completeOrder } from '../controllers/ordersController.js';

const router = express.Router();

router.post('/create', createOrderFromCart);
router.post('/complete', completeOrder);
router.get('/current', getCurrentOrderByTable);
router.get('/pending', getAllPendingOrders);

export default router;