import express from 'express';
import {
    createOrderFromCart,
    getCurrentOrderByTable,
    getOrders,
    completeOrder,
    cancelOrder,
} from '../controllers/ordersController.js';

const router = express.Router();

router.post('/create', createOrderFromCart);
router.post('/complete', completeOrder);
router.post('/cancel', cancelOrder);
router.get('/current', getCurrentOrderByTable);
router.get('/', getOrders);

export default router;