import express from "express";
import upload from "../middleware/upload.js";
import { addFood, deleteFoods, getAllFoods } from "../controllers/foodController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
// Add food item
router.post( "/addFood" , upload.single("image"), addFood );
// Get all food items
router.get( "/getAllFoods", getAllFoods );
// Remove food items
router.delete( "/deleteFoods", deleteFoods );

export default router;  