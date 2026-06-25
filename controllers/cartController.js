import userModel from "../models/userModel.js";
import { getUserIdFromToken } from "../utills/auth.js";
import {
  successResponse,
  errorResponse,
} from "../utills/responseHandler.js";

// Add item to cart
export const addToCart = async (req, res) => {
  try {

    const userData = req.user;
    const userId = userData._id;

    console.log("User Data:", userData);
    console.log("Request Body:", req.body);

    let cartData = await userData.cartData || [];

    if(!cartData[req.body.itemId]){
      cartData[req.body.itemId] =  1;
    } else {
      cartData[req.body.itemId] += 1;
    }
    await userModel.findByIdAndUpdate(userId, { cartData });
    return successResponse(res, "Item added to cart");
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.body || {};
    if (!itemId) return errorResponse(res, "Item ID is required", 400);
    const userData = req.user;
    const userId = userData._id;

    let cartData = userData.cartData || [];

    if (cartData[itemId] > 0) {
      cartData[itemId] -= 1;

      if (cartData[itemId] === 0) {
        delete cartData[itemId];
      }
    }

    await userModel.findByIdAndUpdate(userId, { cartData });
    return successResponse(res, "Item removed from cart");
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// Get user's cart
export const getCart = async (req, res) => {
  try {
    const userData = req.user;
    const userId = userData._id;
    const cartData = userData.cartData || [];
    return successResponse(res, "User's cart retrieved", 200, cartData);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};
