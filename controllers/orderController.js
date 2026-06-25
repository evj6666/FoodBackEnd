import userModel from "../models/userModel.js";
import orderModel from "../models/orderModel.js";
import { errorResponse, successResponse } from "../utills/responseHandler.js";
import {stripe} from "../utills/stripe.js";
// placing user's order for front end
export const placeOrder = async (req, res) => {
    try {
        const userData = req.user;
        const userId = userData._id;

        const { items, amount , address } = req.body || {};

        const newOrder = new orderModel({
            userId,
            items: items,
            amount: amount,
            address: address,
        });

        await newOrder.save();

        // Clear user's cart after placing the order
        await userModel.findByIdAndUpdate(userId, { cartData: {} });

        // create stripe checkout items
        const line_items = items.map((item) => ({
            price_data: {
                currency: "inr",
                product_data: {
                    name: item.name,
                },
                unit_amount: item.price * 100,
            },
            quantity: item.quantity,
        }));

        // Add delivery charges as a separate line item
        line_items.push({
            price_data: {
                currency: "inr",
                product_data: {
                    name: "Delivery Charges",
                },
                unit_amount: 50 * 100, // Example delivery charge
            },
            // Assuming a quantity of 1 for delivery charges
            quantity: 1,
        });

        console.log("Line Items for Stripe Checkout:", line_items);

        // Create a Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            line_items,
            mode: "payment",
            success_url: `${process.env.CLIENT_URL}/order-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL}/order-cancelled`,
            metadata: {
                    orderId: newOrder._id.toString(),
            }
        });
        return successResponse(res, "Order placed successfully", 201,  {
            sessionId: session.id,
            url: session.url,
        });
    } catch (error) {
        return errorResponse(res, error.message || "Internal Server Error");
    }
};

// verfily order payment for front end
export const verifyOrderPayment = async (req, res) => {
    try {
        const { sessionId } = req.body || {};

        if (!sessionId) {
            return errorResponse( res, "Session ID is required", 400 );
        }

        const session = await stripe.checkout.sessions.retrieve( sessionId );

        const orderId = session.metadata.orderId;

        if (session.payment_status === "paid") {
            await orderModel.findByIdAndUpdate(
                orderId,
                {
                    paymentMethod: true,
                    status: "Paid",
                }
            );

            return successResponse( res, "Payment verified successfully" );
        }

        await orderModel.findByIdAndDelete( orderId );

        return errorResponse( res, "Payment failed. Order cancelled", 400 );
    } catch (error) {
        return errorResponse(  res,  error.message || "Internal Server Error" );
    }
};

// user orders for front end
export const getUserOrders = async (req, res) => {
    try {
        const userData = req.user;
        const userId = userData._id;
        const orders = await orderModel.find({ userId }).sort({ createdAt: -1 });
        return successResponse(res, "User orders retrieved successfully", 200, orders);
    } catch (error) {
        return errorResponse(res, error.message || "Internal Server Error");
    }
};

// admin get all orders for front end
export const getAllOrders = async (req, res) => {
  try {
    const orders = await orderModel.find().sort({ createdAt: -1 });
    return successResponse(res, "All orders retrieved successfully", 200, orders);
  } catch (error) {
    return errorResponse(res, error.message || "Internal Server Error");
  }
};

// admin update order status for front end
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body || {};
    if (!orderId || !status) {
      return errorResponse(res, "Order ID and status are required", 400);
    }
    const order = await orderModel.findById(orderId);
    if (!order) {
      return errorResponse(res, "Order not found", 404);
    }
    order.status = status;
    await order.save();
    return successResponse(res, "Order status updated successfully", 200, order);
  } catch (error) {
    return errorResponse(res, error.message || "Internal Server Error");
  }
};
