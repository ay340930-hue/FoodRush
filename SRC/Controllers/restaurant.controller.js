const Restaurant = require("../models/restaurant.model");

// ==========================
// Create Restaurant
// ==========================
async function createRestaurant(req, res) {
    try {
        const {
            name, email, phone, city, state, address,
            pincode, image, cuisine, openingTime, closingTime,
            rating, totalReviews, deliveryAvailable, isOpen,
        } = req.body;

        if (!name || !email || !phone || !city || !state || !address || !pincode || !cuisine || !openingTime || !closingTime) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        const existingEmail = await Restaurant.findOne({ email });
        if (existingEmail) {
            return res.status(400).json({
                success: false,
                message: "A restaurant with this email already exists",
            });
        }

        const existingPhone = await Restaurant.findOne({ phone });
        if (existingPhone) {
            return res.status(400).json({
                success: false,
                message: "A restaurant with this phone number already exists",
            });
        }

        const restaurant = await Restaurant.create({
            name, email, phone, city, state, address,
            pincode, image, cuisine, openingTime, closingTime,
            rating, totalReviews, deliveryAvailable, isOpen,
            // Logged-in user becomes the owner
            owner: req.user._id,
        });

        return res.status(201).json({
            success: true,
            message: "Restaurant created successfully",
            restaurant,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}

// ==========================
// Get All Restaurants
// ==========================
async function getAllRestaurants(req, res) {
    try {
        const restaurants = await Restaurant.find().populate("owner", "name email phone");

        return res.status(200).json({
            success: true,
            message: "Restaurants fetched successfully",
            count: restaurants.length,
            restaurants,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}

// ==========================
// Get Restaurant by ID
// ==========================
async function getRestaurantById(req, res) {
    try {
        // FIX: was using `id` without extracting it from req.params
        const { id } = req.params;

        const restaurant = await Restaurant.findById(id).populate("owner", "name email phone");

        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Restaurant fetched successfully",
            restaurant,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}

// ==========================
// Update Restaurant
// ==========================
const updateRestaurant = async (req, res) => {
    try {
        const { id } = req.params;

        const restaurant = await Restaurant.findById(id);

        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found",
            });
        }

        if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this restaurant",
            });
        }

        const updatedRestaurant = await Restaurant.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            success: true,
            message: "Restaurant updated successfully",
            restaurant: updatedRestaurant,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Delete Restaurant
// ==========================
const deleteRestaurant = async (req, res) => {
    try {
        const { id } = req.params;

        const restaurant = await Restaurant.findById(id);

        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found",
            });
        }

        if (restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this restaurant",
            });
        }

        await Restaurant.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Restaurant deleted successfully",
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createRestaurant,
    getAllRestaurants,
    getRestaurantById,
    updateRestaurant,
    deleteRestaurant,
};