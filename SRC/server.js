
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const session = require("express-session");
const swiggyRoutes = require("./routes/swiggy.routes");

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");



dotenv.config();

const { isProduction } = require("./Controllers/auth.controller");

const app = express();

const production = isProduction();

app.set("trust proxy", 1);

// Database
const connectDB = require("./Config/db");

// Routes
const authRoutes = require("./routes/auth.routes");
const restaurantRoutes = require("./routes/restaurant.routes");
const foodRoutes = require("./routes/food.routes");
const cartRoutes = require("./routes/cart.routes");
const deliveryRoutes = require("./routes/delivery.routes");
const paymentRoutes = require("./routes/payment.routes");
const notificationRoutes = require("./routes/notification.routes");
const orderRoutes = require("./routes/order.routes");
const compareRoutes = require("./routes/compare.routes");
// Middleware
const {
  checkForAuthentication,
} = require("./middleware/auth.middleware");

const errorHandler = require("./middleware/error.middleware");

const normalizedFrontendUrl = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.replace(/\/+$/, "")
  : null;

const allowedOrigins = [
  "https://foodrush-frontend-aapv.onrender.com",
  ...(normalizedFrontendUrl ? [normalizedFrontendUrl] : []),
  ...(!production
    ? [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
      ]
    : []),
];

// CORS configuration
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error("Not allowed by CORS");
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: production,
      sameSite: production ? "none" : "lax",
      maxAge: 10 * 60 * 1000
    }
  })
);


// Authentication middleware
app.use(checkForAuthentication);

// Routes
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/deliveries", deliveryRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/notification", notificationRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
app.use(
  "/api/swiggy",
  swiggyRoutes
);
app.use("/api/compare", compareRoutes);

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "FoodRush is running now!!",
  });
});

// Error handler should be AFTER routes
app.use(errorHandler);

if (require.main === module) {
  // Database connection
  connectDB();

  // Start server
  const PORT = process.env.PORT || 4000;

  app.listen(PORT, () => {
    console.log(`Server connected on port ${PORT}`);
  });
}

module.exports = app;


//POST /api/swiggy/search
//POST /api/swiggy/menu