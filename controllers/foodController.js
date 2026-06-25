import Food from "../models/foodModel.js";
import { errorResponse, successResponse } from "../utills/responseHandler.js";
import { validateRequiredFields } from "../utills/validator.js";
import fs from "fs";
import path from "path";

//add food item
export const addFood = async (req, res) => {
  try {
    const { name, description, price, category } = req.body || {};

    const { isValid, errors } = validateRequiredFields({
      name,
      description,
      price,
      category,
      image: req.file,
    });

    if (!isValid){
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return errorResponse(res, Object.values(errors)[0], 400, errors);
    }

    const food = await Food.create({
      name,
      description,
      price,
      category,
      image: req.file.filename,
    });

    return successResponse(res, "Food added successfully", 201);
  } catch (error) {
    return errorResponse(res, error.message || "Internal Server Error");
  }
};

// get all food items
export const getAllFoods = async (req, res) => {
  try { 
    const foods = await Food.find();
    return successResponse(res,"Foods retrieved successfully" , 200, foods);
  } catch (error) {
    return errorResponse(res, error.message || "Internal Server Error");
  }
};

// remove food item
export const deleteFoods = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || !ids.length) {
      return errorResponse(res, "Please provide food IDs", 400);
    }

    const foods = await Food.find({
      _id: { $in: ids },
    });

    const foundIds = foods.map((food) => food._id.toString());

    const notFoundIds = ids.filter(
      (id) => !foundIds.includes(id)
    );

    // Delete images
    for (const food of foods) {
      if (food.image) {
        const imagePath = path.join(
          process.cwd(),
          "uploads",
          food.image
        );

        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }
    }

    await Food.deleteMany({
      _id: { $in: foundIds },
    });

    return successResponse(res,"Food delete operation completed",200,
      {
        deletedIds: foundIds,
        notFoundIds,
      },
    );
  } catch (error) {
    return errorResponse(res, error.message);
  }
};
