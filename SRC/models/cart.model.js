
const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
    {
        // Type of cart item
        itemType: {
            type: String,
            enum: ["foodrush", "comparison"],
            default: "foodrush",
        },

        // Existing FoodRush MongoDB food
        food: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Food",
            required: function () {
                return this.itemType === "foodrush";
            },
        },

        // Comparison API food details
        comparisonId: {
            type: String,
            required: function () {
                return this.itemType === "comparison";
            },
        },

        name: {
            type: String,
            required: function () {
                return this.itemType === "comparison";
            },
        },

        restaurantName: {
            type: String,
            default: "",
        },

        price: {
            type: Number,
            min: 0,
            required: function () {
                return this.itemType === "comparison";
            },
        },

        image: {
            type: String,
            default: "",
        },

        source: {
            type: String,
            default: "FoodRush",
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
            default: 1,
        },
    }
);

const cartSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Restaurant",
        },

        items: [cartItemSchema],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Cart", cartSchema);
