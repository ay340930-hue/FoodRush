const Notification = require("../models/notification.model");

// ==========================
// Create Notification (HTTP route handler)
// ==========================
const createNotification = async (req, res) => {
    try {
        const { userId, orderId, title, message, type } = req.body;

        if (!userId || !title || !message) {
            return res.status(400).json({
                success: false,
                message: "userId, title, and message are required",
            });
        }

        const notificationData = await Notification.create({
            user: userId,
            order: orderId || null,
            title,
            message,
            type: type || "General",
        });

        return res.status(201).json({
            success: true,
            message: "Notification created successfully",
            notification: notificationData,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Get All Notifications for Logged-in User
// ==========================
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            user: req.user._id,
        })
            .populate("order")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            message: "Notifications fetched successfully",
            notifications,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Mark Notification as Read
// ==========================
const markNotificationAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;

        const notification = await Notification.findOne({
            _id: notificationId,
            user: req.user._id,
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        notification.isRead = true;
        await notification.save();

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Delete Notification
// ==========================
const deleteNotification = async (req, res) => {
    try {
        const { notificationId } = req.params;

        const notification = await Notification.findOneAndDelete({
            _id: notificationId,
            user: req.user._id,
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully",
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Unread Notification Count
// ==========================
const unreadNotificationCount = async (req, res) => {
    try {
        const unreadCount = await Notification.countDocuments({
            user: req.user._id,
            isRead: false,
        });

        return res.status(200).json({
            success: true,
            message: "Unread notification count fetched successfully",
            count: unreadCount,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ==========================
// Internal Helper: Create Order Notification (NOT a route handler)
// ==========================
const createOrderNotification = async (userId, orderId, title, message) => {
    try {
        const notification = await Notification.create({
            user: userId,
            order: orderId,
            title,
            message,
            type: "Order",
        });

        return notification;

    } catch (error) {
        // Log error but don't crash the calling function
        console.error("createOrderNotification error:", error.message);
        return null;
    }
};

module.exports = {
    createNotification,
    getNotifications,
    markNotificationAsRead,
    deleteNotification,
    unreadNotificationCount,
    createOrderNotification,
};