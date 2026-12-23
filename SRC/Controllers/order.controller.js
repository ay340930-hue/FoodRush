const Cart = require("../models/cart.model");
const Food = require("../models/food.model");
const Order = require("../models/order.model");
const Restaurant = require("../models/restaurant.model");
const { createOrderNotification } = require("../Controllers/notification.controller");


// ==========================
// Create Order (manual items)
// ==========================
const createOrder = async (req, res) => {
    try {
        const { restaurant, items, deliveryAddress, paymentMethod } = req.body;

        if (!restaurant || !items || items.length === 0 || !deliveryAddress || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        const restaurantData = await Restaurant.findById(restaurant);
        if (!restaurantData) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found",
            });
        }

        let subTotal = 0;
        const orderItems = [];

        for (const item of items) {
            const food = await Food.findById(item.food);

            if (!food) {
                return res.status(404).json({
                    success: false,
                    message: "Food item not found",
                });
            }

            if (food.restaurant.toString() !== restaurant.toString()) {
                return res.status(400).json({
                    success: false,
                    message: "Food item does not belong to this restaurant",
                });
            }

            subTotal += food.price * item.quantity;

            orderItems.push({
                food: food._id,
                quantity: item.quantity,
                price: food.price,
            });
        }

        const deliveryFee = subTotal >= 500 ? 0 : 40;
        const tax = parseFloat((subTotal * 0.05).toFixed(2));
        const discount = 0;
        const totalAmount = parseFloat((subTotal + deliveryFee + tax - discount).toFixed(2));

        const newOrder = await Order.create({
            customer: req.user._id,
            restaurant,
            items: orderItems,
            subtotal: subTotal,
            deliveryFee,
            tax,
            discount,
            totalAmount,
            deliveryAddress,
            paymentMethod,
            paymentStatus: "Pending",
            orderStatus: "Pending",
        });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order: newOrder,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get My Orders (customer)
// ==========================
const getMyOrders = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const orders = await Order.find({ customer: req.user._id })
            .populate("restaurant", "name image city")
            .populate("items.food", "name image price")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalOrders = await Order.countDocuments({ customer: req.user._id });

        return res.status(200).json({
            success: true,
            page,
            limit,
            totalOrders,
            totalPages: Math.ceil(totalOrders / limit),
            orders,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get Order by ID
// ==========================
const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        const orderData = await Order.findById(id)
            .populate("restaurant", "name image city address")
            .populate("items.food", "name image price");

        if (!orderData) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        // FIX: was checking req.user !== "admin" instead of req.user.role
        if (orderData.customer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this order",
            });
        }

        return res.status(200).json({
            success: true,
            order: orderData,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Update Order Status (restaurant/admin)
// ==========================
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        // FIX: was using `status` (undefined) — correct variable is `orderStatus`
        const { orderStatus } = req.body;

        const allowedStatuses = ["Pending", "Accepted", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status",
            });
        }

        const orderData = await Order.findById(id).populate("restaurant", "owner");

        if (!orderData) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        if (orderData.restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this order",
            });
        }

        orderData.orderStatus = orderStatus;
        await orderData.save();

        // FIX: was using undefined `status` and `order` variables
        let title = "";
        let message = "";

        if (orderStatus === "Accepted") {
            title = "Order Accepted";
            message = "Your order has been accepted by the restaurant";
        } else if (orderStatus === "Preparing") {
            title = "Order Being Prepared";
            message = "Your order is being prepared by the restaurant";
        } else if (orderStatus === "Out for Delivery") {
            title = "Order Out for Delivery";
            message = "Your order is out for delivery";
        } else if (orderStatus === "Delivered") {
            title = "Order Delivered";
            message = "Your order has been delivered";
        }

        if (title && message) {
            await createOrderNotification(
                orderData.customer,
                orderData._id,
                title,
                message
            );
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order: orderData,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Cancel Order (customer)
// ==========================
const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;

        const orderData = await Order.findById(id);

        if (!orderData) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        if (orderData.customer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to cancel this order",
            });
        }

        if (orderData.orderStatus === "Delivered" || orderData.orderStatus === "Cancelled") {
            return res.status(400).json({
                success: false,
                message: "This order cannot be cancelled",
            });
        }

        orderData.orderStatus = "Cancelled";
        await orderData.save();

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully",
            order: orderData,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get Restaurant Orders (restaurant/admin)
// ==========================
const getRestaurantOrders = async (req, res) => {
    try {
        // FIX: was using Order.findById with owner filter — must use Restaurant model
        const restaurantData = await Restaurant.findOne({ owner: req.user._id });

        if (!restaurantData) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found for this user",
            });
        }

        const orders = await Order.find({ restaurant: restaurantData._id })
            .populate("customer", "name email")
            .populate("items.food", "name price image")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get Restaurant Orders by Status
// ==========================
const getRestaurantByStatus = async (req, res) => {
    try {
        const { status } = req.query;

        const allowedStatuses = ["Pending", "Accepted", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status",
            });
        }

        const restaurantData = await Restaurant.findOne({ owner: req.user._id });

        if (!restaurantData) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found",
            });
        }

        const orders = await Order.find({
            restaurant: restaurantData._id,
            orderStatus: status,
        })
            .populate("customer", "name email")
            .populate("items.food", "name price image")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Update Payment Status
// ==========================
const updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentStatus } = req.body;

        const allowedStatuses = ["Pending", "Paid", "Failed", "Refunded"];

        if (!allowedStatuses.includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status",
            });
        }

        const orderData = await Order.findById(id);

        if (!orderData) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        if (orderData.customer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update payment status",
            });
        }

        orderData.paymentStatus = paymentStatus;
        await orderData.save();

        return res.status(200).json({
            success: true,
            message: "Payment status updated successfully",
            order: orderData,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get Order History (delivered/cancelled)
// ==========================
const getOrderHistory = async (req, res) => {
    try {
        // FIX: was using findById (wrong), Customer (wrong case), wrong populate field
        const orders = await Order.find({
            customer: req.user._id,
            orderStatus: { $in: ["Delivered", "Cancelled"] },
        })
            .populate("restaurant", "name image city")
            .populate("items.food", "name image price")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Create Order from Cart (checkout)
// ==========================
const createOrderFromCart = async (req, res) => {
    try {
        const { deliveryAddress, paymentMethod } = req.body;

        if (!deliveryAddress || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: "Delivery address and payment method are required",
            });
        }

        const customerId = req.user._id;

        const cart = await Cart.findOne({ customer: customerId })
            .populate("items.food");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty",
            });
        }

        const orderItems = [];
        let subtotal = 0;

        for (const item of cart.items) {
            const food = item.food;

            if (!food) {
                return res.status(404).json({
                    success: false,
                    message: "A food item in your cart was not found",
                });
            }

            const itemTotal = food.price * item.quantity;
            subtotal += itemTotal;

            orderItems.push({
                food: food._id,
                quantity: item.quantity,
                price: food.price,
            });
        }

        const deliveryFee = subtotal >= 500 ? 0 : 40;
        const tax = parseFloat((subtotal * 0.05).toFixed(2));
        const discount = 0;
        const totalAmount = parseFloat((subtotal + deliveryFee + tax - discount).toFixed(2));

        const order = await Order.create({
            customer: customerId,
            restaurant: cart.restaurant,
            items: orderItems,
            subtotal,
            deliveryFee,
            tax,
            discount,
            totalAmount,
            deliveryAddress,
            paymentMethod,
            paymentStatus: "Pending",
            orderStatus: "Pending",
        });

        // Clear cart only after successful order creation
        cart.items = [];
        cart.restaurant = undefined;
        await cart.save();

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order,
        });

    } catch (error) {
        console.error("Create order from cart error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message,
        });
    }
};


module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    updateOrderStatus,
    cancelOrder,
    getRestaurantOrders,
    getRestaurantByStatus,
    updatePaymentStatus,
    getOrderHistory,
    createOrderFromCart,
};