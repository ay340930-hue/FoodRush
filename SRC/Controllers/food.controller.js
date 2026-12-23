const Food = require("../models/food.model");

// ==========================
// Create Food
// ==========================
const createFood = async (req, res) => {
    try {
        const { name, description, price, image, category, isVeg, preparationTime, restaurant } = req.body;

        // FIX: proper validation — check isVeg explicitly for undefined
        if (!name || !description || !price || !image || !category || isVeg === undefined || !preparationTime || !restaurant) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        const food = await Food.create({
            name, description, price, image, category, isVeg, preparationTime, restaurant,
        });

        return res.status(201).json({
            success: true,
            message: "Food created successfully",
            food,
        });

    } catch (error) {
        // FIX: success was incorrectly set to true on error
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Get All Foods
// ==========================
const getAllFoods = async (req, res) => {
    try {
        // Support optional filtering by restaurant and category
        const filter = {};

        if (req.query.restaurant) {
            filter.restaurant = req.query.restaurant;
        }

        if (req.query.category) {
            filter.category = req.query.category;
        }

        if (req.query.isVeg !== undefined) {
            filter.isVeg = req.query.isVeg === "true";
        }

        const foods = await Food.find(filter).populate("restaurant", "name city");

        return res.status(200).json({
            success: true,
            message: "Foods fetched successfully",
            count: foods.length,
            foods,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Get Food by ID
// ==========================
const getFoodById = async (req, res) => {
    try {
        const { id } = req.params;

        const food = await Food.findById(id).populate("restaurant", "name city address");

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Food fetched successfully",
            food,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Update Food
// ==========================
const updateFood = async (req, res) => {
    try {
        const { id } = req.params;

        const food = await Food.findById(id).populate({
            path: "restaurant",
            select: "owner name",
        });

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found",
            });
        }

        // FIX: was 402 (Payment Required) — should be 403 Forbidden
        if (food.restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this food item",
            });
        }

        const updatedFood = await Food.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        );

        // FIX: was 201 — should be 200 for updates
        return res.status(200).json({
            success: true,
            message: "Food updated successfully",
            food: updatedFood,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Delete Food
// ==========================
const deleteFood = async (req, res) => {
    try {
        const { id } = req.params;

        const food = await Food.findById(id).populate({
            path: "restaurant",
            select: "owner name",
        });

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found",
            });
        }

        if (food.restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this food item",
            });
        }

        await food.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Food deleted successfully",
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createFood,
    getAllFoods,
    getFoodById,
    updateFood,
    deleteFood,
};