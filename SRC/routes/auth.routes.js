const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getProfile,
} = require("../Controllers/auth.controller");

const {
    checkForAuthentication,
    restrictTo,
} = require("../middleware/auth.middleware");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Logout
router.post("/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "lax",
    });
    return res.status(200).json({
        success: true,
        message: "Logged out successfully",
    });
});

// Profile (logged-in users only)
router.get(
    "/profile",
    checkForAuthentication,
    restrictTo(["customer", "restaurant", "admin", "delivery"]),
    getProfile
);

// Admin test route
router.get(
    "/admin",
    checkForAuthentication,
    restrictTo(["admin"]),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Welcome Admin",
            user: req.user,
        });
    }
);

module.exports = router;