import express from 'express';
import { createOrderFromCart } from '../controllers/ordersController.js';

const router = express.Router();

router.post('/create', createOrderFromCart);

export default router;