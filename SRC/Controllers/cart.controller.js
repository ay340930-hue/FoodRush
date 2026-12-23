
const Cart = require("../models/cart.model");
const Food = require("../models/food.model");
const mongoose = require("mongoose");

// ========================================
// ADD TO CART
// ========================================

const addToCart = async (req, res) => {
    try {
        const {
            itemType = "foodrush",
            foodId,
            comparisonId,
            name,
            restaurantName,
            price,
            image,
            source = "FoodRush",
            quantity = 1,
        } = req.body;

        const itemQuantity = Number(quantity);

        if (!Number.isInteger(itemQuantity) || itemQuantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1",
            });
        }

        const customerId = req.user._id;

        let cart = await Cart.findOne({ customer: customerId });

        if (!cart) {
            cart = new Cart({
                customer: customerId,
                items: [],
            });
        }

        // --------------------------------
        // FOODRUSH DATABASE FOOD
        // --------------------------------

        if (itemType === "foodrush") {
            if (!foodId || !mongoose.Types.ObjectId.isValid(foodId)) {
                return res.status(400).json({
                    success: false,
                    message: "Valid food ID is required",
                });
            }

            const food = await Food.findById(foodId);

            if (!food) {
                return res.status(404).json({
                    success: false,
                    message: "Food not found",
                });
            }

            const existingItem = cart.items.find(
                (item) =>
                    item.itemType === "foodrush" &&
                    item.food &&
                    item.food.toString() === foodId
            );

            if (existingItem) {
                existingItem.quantity += itemQuantity;
            } else {
                cart.items.push({
                    itemType: "foodrush",
                    food: food._id,
                    name: food.name,
                    restaurantName: "",
                    price: food.price,
                    image: food.image || "",
                    source: "FoodRush",
                    quantity: itemQuantity,
                });
            }

            // Keep the restaurant field for compatibility
            // with existing FoodRush carts.
            if (!cart.restaurant && food.restaurant) {
                cart.restaurant = food.restaurant;
            }
        }

        // --------------------------------
        // COMPARISON API DEMO FOOD
        // --------------------------------

        else if (itemType === "comparison") {
            if (
                !comparisonId ||
                !name ||
                price === undefined ||
                !Number.isFinite(Number(price)) ||
                Number(price) < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Comparison item details are incomplete",
                });
            }

            const existingItem = cart.items.find(
                (item) =>
                    item.itemType === "comparison" &&
                    item.comparisonId === String(comparisonId)
            );

            if (existingItem) {
                existingItem.quantity += itemQuantity;
            } else {
                cart.items.push({
                    itemType: "comparison",
                    comparisonId: String(comparisonId),
                    name,
                    restaurantName: restaurantName || "Unknown Restaurant",
                    price: Number(price),
                    image: image || "",
                    source,
                    quantity: itemQuantity,
                });
            }
        }

        else {
            return res.status(400).json({
                success: false,
                message: "Invalid item type",
            });
        }

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Item added to cart successfully",
            cart,
        });

    } catch (error) {
        console.error("Add to cart error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ========================================
// GET CART
// ========================================

const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            customer: req.user._id,
        })
            .populate("items.food")
            .populate("restaurant");

        if (!cart) {
            return res.status(200).json({
                success: true,
                message: "Cart is empty",
                cart: null,
            });
        }

        return res.status(200).json({
            success: true,
            cart,
        });

    } catch (error) {
        console.error("Get cart error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ========================================
// UPDATE CART ITEM QUANTITY
// ========================================

const updateCart = async (req, res) => {
    try {
        const { foodId: itemId } = req.params;
        const itemType = req.query.itemType || "foodrush";
        const quantity = Number(req.body.quantity);

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1",
            });
        }

        const cart = await Cart.findOne({
            customer: req.user._id,
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found",
            });
        }

        let item;

        if (itemType === "foodrush") {
            if (!mongoose.Types.ObjectId.isValid(itemId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid food ID",
                });
            }

            item = cart.items.find(
                (entry) =>
                    entry.itemType === "foodrush" &&
                    entry.food &&
                    entry.food.toString() === itemId
            );
        } else if (itemType === "comparison") {
            item = cart.items.find(
                (entry) =>
                    entry.itemType === "comparison" &&
                    entry.comparisonId === itemId
            );
        } else {
            return res.status(400).json({
                success: false,
                message: "Invalid item type",
            });
        }

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found in cart",
            });
        }

        item.quantity = quantity;

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart updated successfully",
            cart,
        });

    } catch (error) {
        console.error("Update cart error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ========================================
// REMOVE ITEM FROM CART
// ========================================

const removeCart = async (req, res) => {
    try {
        const { foodId: itemId } = req.params;
        const itemType = req.query.itemType || "foodrush";

        const cart = await Cart.findOne({
            customer: req.user._id,
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found",
            });
        }

        if (itemType === "foodrush") {
            if (!mongoose.Types.ObjectId.isValid(itemId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid food ID",
                });
            }

            cart.items = cart.items.filter(
                (item) =>
                    !(
                        item.itemType === "foodrush" &&
                        item.food &&
                        item.food.toString() === itemId
                    )
            );
        } else if (itemType === "comparison") {
            cart.items = cart.items.filter(
                (item) =>
                    !(
                        item.itemType === "comparison" &&
                        item.comparisonId === itemId
                    )
            );
        } else {
            return res.status(400).json({
                success: false,
                message: "Invalid item type",
            });
        }

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Item removed from cart",
            cart,
        });

    } catch (error) {
        console.error("Remove cart error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ========================================
// CLEAR CART
// ========================================

const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            customer: req.user._id,
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found",
            });
        }

        cart.items = [];
        cart.restaurant = undefined;

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully",
            cart,
        });

    } catch (error) {
        console.error("Clear cart error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ========================================
// EXPORT FUNCTIONS
// ========================================

module.exports = {
    addToCart,
    getCart,
    updateCart,
    removeCart,
    clearCart,
};
