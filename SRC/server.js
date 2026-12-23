
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const session = require("express-session");
const swiggyRoutes = require("./routes/swiggy.routes");

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");



dotenv.config();

const app = express();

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

// CORS configuration
app.use(
  cors({
    origin: "https://foodrush-frontend-aapv.onrender.com",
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
      secure: false,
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

// Database connection
connectDB();

// Start server
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server connected on port ${PORT}`);
});


//POST /api/swiggy/search
//POST /api/swiggy/menu