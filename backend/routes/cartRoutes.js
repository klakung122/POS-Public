import express from 'express';
import { addToCart, getCartCountByTableId, getCartByTableId, decreaseCartItem } from '../controllers/cartController.js';
const router = express.Router();

router.post('/add', addToCart);
router.get('/count/:table_id', getCartCountByTableId);
router.get('/:table_id', getCartByTableId);
router.post('/decrease', decreaseCartItem);

export default router;
