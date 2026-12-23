const { createOrderNotification } = require("../Controllers/notification.controller");
const Payment = require("../models/payment.model");
const Order = require("../models/order.model");

// ==========================
// Create Payment
// ==========================
const createPayment = async (req, res) => {
    try {
        const { orderId, paymentMethod } = req.body;

        if (!orderId || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: "orderId and paymentMethod are required",
            });
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        // FIX: was `order.Customer` (wrong case) — should be `order.customer`
        if (order.customer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to make payment for this order",
            });
        }

        const existingPayment = await Payment.findOne({ order: orderId });

        if (existingPayment) {
            return res.status(400).json({
                success: false,
                message: "Payment already exists for this order",
            });
        }

        const payment = await Payment.create({
            order: orderId,
            paymentMethod,
            amount: order.totalAmount,
            paymentStatus: "Pending",
        });

        return res.status(201).json({
            success: true,
            message: "Payment created successfully",
            payment,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Get Payment by Order ID
// ==========================
const getPaymentById = async (req, res) => {
    try {
        const { orderId } = req.params;

        if (!orderId) {
            return res.status(400).json({
                success: false,
                message: "orderId is required",
            });
        }

        // FIX: was using Payment.findById({order:orderId}) — findById takes a single ID
        const payment = await Payment.findOne({ order: orderId });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found for this order",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Payment fetched successfully",
            payment,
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
        const { paymentId } = req.params;
        const { paymentStatus, transactionId } = req.body;

        if (!paymentStatus) {
            return res.status(400).json({
                success: false,
                message: "Payment status is required",
            });
        }

        // FIX: aligned enum with the Payment model
        const allowedStatus = ["Pending", "Paid", "Failed", "Refunded"];

        if (!allowedStatus.includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status",
            });
        }

        const payment = await Payment.findById(paymentId);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found",
            });
        }

        payment.paymentStatus = paymentStatus;

        if (transactionId) {
            payment.transactionId = transactionId;
        }

        await payment.save();

        const order = await Order.findById(payment.order);

        if (order) {
            if (paymentStatus === "Paid") {
                order.paymentStatus = "Paid";
                await order.save();
                await createOrderNotification(
                    order.customer,
                    order._id,
                    "Payment Successful",
                    "Your payment has been completed successfully"
                );
            }

            if (paymentStatus === "Failed") {
                await createOrderNotification(
                    order.customer,
                    order._id,
                    "Payment Failed",
                    "Your payment could not be completed"
                );
            }

            if (paymentStatus === "Refunded") {
                await createOrderNotification(
                    order.customer,
                    order._id,
                    "Payment Refunded",
                    "Your payment has been refunded"
                );
            }
        }

        return res.status(200).json({
            success: true,
            message: "Payment status updated successfully",
            payment,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Refund Payment
// ==========================
const refundPayment = async (req, res) => {
    try {
        const { paymentId } = req.params;

        const payment = await Payment.findById(paymentId);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found",
            });
        }

        if (payment.paymentStatus === "Refunded") {
            return res.status(400).json({
                success: false,
                message: "Payment has already been refunded",
            });
        }

        payment.paymentStatus = "Refunded";
        await payment.save();

        return res.status(200).json({
            success: true,
            message: "Payment refunded successfully",
            payment,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createPayment,
    getPaymentById,
    updatePaymentStatus,
    refundPayment,
};