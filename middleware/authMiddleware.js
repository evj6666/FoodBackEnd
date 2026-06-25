import User from "../models/userModel.js";
import { errorResponse } from "../utills/responseHandler.js";
import {
  getTokenFromHeader,
  verifyToken,
} from "../utills/auth.js";

const authMiddleware = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req);

    if (!token) return errorResponse(res, "Authorization token is required", 401);

    const decoded = verifyToken(token);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) return errorResponse(res, "User not found", 404);

    req.user = user;
    req.userId = user._id;

    return next();
    
  } catch (error) {
    return errorResponse(
      res,
      error.name === "TokenExpiredError"
        ? "Token expired. Please login again"
        : error.name === "JsonWebTokenError"
        ? "Invalid token"
        : error.message || "Unauthorized",
      401
    );
  }
};

export default authMiddleware;