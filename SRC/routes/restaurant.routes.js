const express = require("express");
const router = express.Router();

const {
    createRestaurant,
    getAllRestaurants,
    getRestaurantById,
    updateRestaurant,
    deleteRestaurant,
} = require("../Controllers/restaurant.controller");

const {
    checkForAuthentication,
    restrictTo,
} = require("../middleware/auth.middleware");

// Get all restaurants (public)
router.get("/", getAllRestaurants);

// Get restaurant by ID (public) — FIX: was missing this route
router.get("/:id", getRestaurantById);

// Create restaurant (restaurant role only)
router.post(
    "/create",
    checkForAuthentication,
    restrictTo(["restaurant", "admin"]),
    createRestaurant
);

// Update restaurant
router.put(
    "/:id",
    checkForAuthentication,
    restrictTo(["restaurant", "admin"]),
    updateRestaurant
);

// Delete restaurant
router.delete(
    "/:id",
    checkForAuthentication,
    restrictTo(["restaurant", "admin"]),
    deleteRestaurant
);

module.exports = router;