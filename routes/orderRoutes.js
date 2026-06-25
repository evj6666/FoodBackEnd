import express from 'express';
import { getAllOrders, getUserOrders, placeOrder, updateOrderStatus, verifyOrderPayment } from '../controllers/orderController.js';
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// place Order
router.post('/placeOrder',authMiddleware , placeOrder )
router.post('/verifyPayment' , verifyOrderPayment )
router.get('/userOrders' , authMiddleware, getUserOrders )
router.get('/lists' , getAllOrders)
router.post('/status' , updateOrderStatus)


export default router;