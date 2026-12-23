const { createOrderNotification } = require("../Controllers/notification.controller");
const Delivery = require("../models/delivery.model");
const Order = require("../models/order.model");

// ==========================
// Create Delivery
// ==========================
const createDelivery = async (req, res) => {
    try {
        const { orderId, pickupLocation, deliveryLocation } = req.body;

        if (!orderId || !pickupLocation || !deliveryLocation) {
            return res.status(400).json({
                success: false,
                message: "orderId, pickupLocation, and deliveryLocation are required",
            });
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        const existingDelivery = await Delivery.findOne({ order: orderId });

        if (existingDelivery) {
            return res.status(400).json({
                success: false,
                message: "A delivery for this order already exists",
            });
        }

        const delivery = await Delivery.create({
            order: orderId,
            pickupLocation,
            deliveryLocation,
        });

        return res.status(201).json({
            success: true,
            message: "Delivery created successfully",
            delivery,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Assign Delivery Person
// ==========================
const assignDeliveryPerson = async (req, res) => {
    try {
        const { deliveryId } = req.params;
        const { deliveryPersonId } = req.body;

        if (!deliveryPersonId) {
            return res.status(400).json({
                success: false,
                message: "deliveryPersonId is required",
            });
        }

        const User = require("../models/user.model");
        const deliveryPerson = await User.findById(deliveryPersonId);

        if (!deliveryPerson) {
            return res.status(404).json({
                success: false,
                message: "Delivery person not found",
            });
        }

        if (deliveryPerson.role !== "delivery") {
            return res.status(400).json({
                success: false,
                message: "The specified user is not a delivery person",
            });
        }

        const delivery = await Delivery.findById(deliveryId);

        if (!delivery) {
            return res.status(404).json({
                success: false,
                message: "Delivery not found",
            });
        }

        delivery.deliveryPerson = deliveryPersonId;
        delivery.status = "Assigned";
        await delivery.save();

        return res.status(200).json({
            success: true,
            message: "Delivery person assigned successfully",
            delivery,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Update Delivery Status
// ==========================
const updateDeliveryStatus = async (req, res) => {
    try {
        const { deliveryId } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                message: "Status is required",
            });
        }

        const allowedStatus = ["Assigned", "Picked Up", "Out for Delivery", "Delivered"];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status value",
            });
        }

        const delivery = await Delivery.findById(deliveryId);

        if (!delivery) {
            return res.status(404).json({
                success: false,
                message: "Delivery not found",
            });
        }

        // FIX: was using .Tostring() (invalid) — correct is .toString()
        if (!delivery.deliveryPerson || delivery.deliveryPerson.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to this delivery",
            });
        }

        // Validate state transition
        const currentStatus = delivery.status;
        const validNextStatus = {
            "Assigned": "Picked Up",
            "Picked Up": "Out for Delivery",
            "Out for Delivery": "Delivered",
        };

        if (validNextStatus[currentStatus] !== status) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from "${currentStatus}" to "${status}"`,
            });
        }

        delivery.status = status;
        await delivery.save();

        // Update linked order and send notifications
        const order = await Order.findById(delivery.order);

        if (order) {
            if (status === "Picked Up") {
                await createOrderNotification(
                    order.customer,
                    order._id,
                    "Order Picked Up",
                    "Your order has been picked up by the delivery person"
                );
            }

            if (status === "Out for Delivery") {
                order.orderStatus = "Out for Delivery";
                await order.save();
                await createOrderNotification(
                    order.customer,
                    order._id,
                    "Order Out for Delivery",
                    "Your order is out for delivery"
                );
            }

            if (status === "Delivered") {
                order.orderStatus = "Delivered";
                await order.save();
                await createOrderNotification(
                    order.customer,
                    order._id,
                    "Order Delivered",
                    "Your order has been delivered"
                );
            }
        }

        return res.status(200).json({
            success: true,
            message: "Delivery status updated successfully",
            delivery,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get Delivery by ID
// ==========================
const getDeliveryById = async (req, res) => {
    try {
        const { deliveryId } = req.params;

        const delivery = await Delivery.findById(deliveryId)
            .populate("order")
            .populate("deliveryPerson", "name email role");

        if (!delivery) {
            return res.status(404).json({
                success: false,
                message: "Delivery not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Delivery fetched successfully",
            delivery,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get My Deliveries (delivery person)
// ==========================
const getMyDeliveries = async (req, res) => {
    try {
        // FIX: was using .poppulate() (typo) and wrong field name
        const deliveries = await Delivery.find({
            deliveryPerson: req.user._id,
        })
            .populate("order")
            .populate("deliveryPerson", "name email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Deliveries fetched successfully",
            count: deliveries.length,
            deliveries,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get Delivery for a Specific Order (customer)
// ==========================
const getMyOrderDelivery = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        // FIX: was using .Tostring() (invalid) and `order.Customer` (wrong case)
        if (order.customer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this delivery",
            });
        }

        const delivery = await Delivery.findOne({ order: orderId })
            .populate("order")
            .populate("deliveryPerson", "name email role");

        if (!delivery) {
            return res.status(404).json({
                success: false,
                message: "Delivery information not available yet",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Delivery fetched successfully",
            delivery,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get Delivery History (delivery person)
// ==========================
const getDeliveryHistory = async (req, res) => {
    try {
        // FIX: was using .poppulate() (typo) and referencing undefined `deliveries` variable
        const deliveries = await Delivery.find({
            deliveryPerson: req.user._id,
            status: "Delivered",
        })
            .populate("order")
            .populate("deliveryPerson", "name email role")
            .sort({ updatedAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Delivery history fetched successfully",
            count: deliveries.length,
            deliveries,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ==========================
// Get All Deliveries (admin)
// ==========================
const getAllDeliveries = async (req, res) => {
    try {
        // FIX: `crratedAt` typo fixed to `createdAt`
        const deliveries = await Delivery.find()
            .populate("order")
            .populate("deliveryPerson", "name email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "All deliveries fetched successfully",
            count: deliveries.length,
            deliveries,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            // FIX: was `message.error` (undefined), should be `error.message`
            message: error.message,
        });
    }
};


module.exports = {
    createDelivery,
    assignDeliveryPerson,
    updateDeliveryStatus,
    getDeliveryById,
    getMyDeliveries,
    getMyOrderDelivery,
    getDeliveryHistory,
    getAllDeliveries,
};