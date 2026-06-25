import User from "../models/userModel.js";
import validator from "validator";
import {
  successResponse,
  errorResponse,
  buildUserResponse,
} from "../utills/responseHandler.js";

import {
  generateToken,
  hashPassword,
  comparePassword,
} from "../utills/auth.js";

// Register User
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return errorResponse( res, "All fields are required", 400);
    }

    if (!validator.isEmail(email)) {
      return errorResponse( res, "Please enter a valid email",  400 );
    }

    if (password.length < 6) {
      return errorResponse( res, "Password must be at least 6 characters",  400);
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return errorResponse( res,  "User already exists", 400);
    }

    const user = await User.create({
      name,
      email,
      password: await hashPassword(password),
    });

    const token = generateToken(user._id);
    return successResponse(res , "User registered successfully", 201 );
    
  } catch (error) {
    return errorResponse(res, error.message || "Internal Server Error");
  }
};

// Login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return errorResponse( res, "Email and password are required", 400);
    }

    const user = await User.findOne({ email, });

    if (!user) {
      return errorResponse( res, "Invalid credentials", 401);
    }

    const isMatch = await comparePassword(
      password,
      user.password
    );

    if (!isMatch) {
      return errorResponse( res, "Invalid credentials", 401);
    }

    const token = generateToken(user._id);
    return successResponse( res, "Login successful", 200 , buildUserResponse(user, token));
  } catch (error) {

    return errorResponse( res,  error.message || "Internal Server Error");

  }
};