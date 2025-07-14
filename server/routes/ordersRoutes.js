import express from 'express';
import {
    createOrderFromCart,
    getCurrentOrderByTable,
    getAllOrders,
    getAllPendingOrders,
    getAllCompletedOrders,
    getAllCancelledOrders,
    completeOrder,
    cancelOrder,
} from '../controllers/ordersController.js';

const router = express.Router();

router.post('/create', createOrderFromCart);
router.post('/complete', completeOrder);
router.post('/cancel', cancelOrder);
router.get('/current', getCurrentOrderByTable);
router.get('/all', getAllOrders);
router.get('/pending', getAllPendingOrders);
router.get('/completed', getAllCompletedOrders);
router.get('/cancelled', getAllCancelledOrders);

export default router;