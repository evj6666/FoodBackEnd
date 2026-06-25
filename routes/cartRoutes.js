import express from 'express';
import { addToCart , removeFromCart , getCart } from '../controllers/cartController.js';
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Add item to cart
router.post('/addCart', authMiddleware , addToCart);
// Get user's cart
router.get('/getCart', authMiddleware , getCart);
// Remove item from cart
router.post('/remove', authMiddleware , removeFromCart);

export default router;