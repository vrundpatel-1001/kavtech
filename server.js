//DNS configuration
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
// Load Environment Variables
const dotenvResult = require("dotenv").config({
    path: require("path").resolve(__dirname, ".env"),
    override: true
});

console.log("ENV PATH:", require("path").resolve(__dirname, ".env"));
console.log("ENV ERROR:", dotenvResult.error?.message || "None");
console.log("ENV KEYS:", Object.keys(dotenvResult.parsed || {}));
console.log("MongoDB URI Loaded:", !!process.env.MONGODB_URI);
// Import Path Module
const path = require("path");

// Import Express
const express = require("express");

// Import Database Connection
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

// Import Authentication Middleware
const protect = require("./middleware/authMiddleware");

// Import Product Routes
const productRoutes = require("./routes/productRoutes");

const orderRoutes = require("./routes/orderRoutes");

const contactRoutes = require("./routes/contactRoutes");

// Initialize Express
const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use("/api/orders", orderRoutes);
// Serve Frontend Files
app.use(express.static(path.join(__dirname, "public")));
// Authentication Routes
app.use("/api/auth", authRoutes);

// Product Routes
app.use("/api/products", productRoutes);

// Contact Routes
app.use("/api/contact", contactRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Welcome to KAVTECH Backend Server!");
});

// Health Check API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "KAVTECH Backend is Running Successfully!"
    });
});
// =====================================
// PROTECTED TEST API
// =====================================

app.get("/api/protected", protect, (req, res) => {

    res.status(200).json({

        success: true,

        message: "Protected API accessed successfully!",

        userId: req.user.userId

    });

});

// Start Server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
        console.log("KAVTECH Backend Server Started!");
        console.log(`Server: http://localhost:${PORT}`);
    });
};

startServer();
