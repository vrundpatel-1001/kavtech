// =====================================
// KAVTECH - AUTHENTICATION ROUTES
// =====================================

// Import Express
const express = require("express");

// Import User Model
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Import Authentication Middleware
const protect = require("../middleware/authMiddleware");

// Initialize Router
const router = express.Router();


// =====================================
// USER REGISTRATION API
// =====================================

router.post("/register", async (req, res) => {

    try {

        // Get user details
        const { name, email, password } = req.body;


        // Check required fields
        if (!name || !email || !password) {

            return res.status(400).json({

                success: false,
                message: "All fields are required."

            });

        }


        // Normalize user data
        const userName = name.trim();
        const userEmail = email.trim().toLowerCase();


        // Validate name and email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!userName || !emailPattern.test(userEmail)) {

            return res.status(400).json({

                success: false,
                message: "Please enter valid name and email."

            });

        }


        // Check password length
        if (password.length < 8) {

            return res.status(400).json({

                success: false,
                message: "Password must contain at least 8 characters."

            });

        }


        // Check existing user
        const existingUser = await User.findOne({

            email: userEmail

        });


        if (existingUser) {

            return res.status(409).json({

                success: false,
                message: "Email is already registered."

            });

        }


        // Create new user
        const newUser = await User.create({

            name: userName,
            email: userEmail,
            password: password

        });


        // Send successful response
        res.status(201).json({

            success: true,

            message: "Account created successfully!",

            user: {

                id: newUser._id,
                name: newUser.name,
                email: newUser.email

            }

        });

    }

    catch (error) {

        // Handle duplicate email
        if (error.code === 11000) {

            return res.status(409).json({

                success: false,
                message: "Email is already registered."

            });

        }


        console.error("Registration Error:", error);

        res.status(500).json({

            success: false,
            message: "Server error during registration."

        });

    }

});
// =====================================
// USER LOGIN API
// =====================================

router.post("/login", async (req, res) => {

    try {

        // Get login details
        const { email, password } = req.body;

        // Check required fields
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {

            return res.status(400).json({

                success: false,
                message: "Email and password are required."

            });

        }

        // Normalize email
        const userEmail = email.trim().toLowerCase();

        // Find user in database
        const user = await User.findOne({

            email: userEmail

        });

        // Check if user exists
        if (!user) {

            return res.status(401).json({

                success: false,
                message: "Invalid email or password."

            });

        }

        // Compare password
        const isPasswordValid = await user.comparePassword(password);
        console.log("[LOGIN DEBUG] Password Matched:", isPasswordValid);
        if (!isPasswordValid) {

            return res.status(401).json({

                success: false,
                message: "Invalid email or password."

            });

        }

        // Check JWT Secret
        if (!process.env.JWT_SECRET) {

            throw new Error("JWT_SECRET is not configured.");

        }

        // Generate JWT Token
        const token = jwt.sign(

            { userId: user._id.toString() },

            process.env.JWT_SECRET,

            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }

        );

        // Send successful response
        res.status(200).json({

            success: true,

            message: "Login successful!",

            token: token,

            user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
}
        });

    }

    catch (error) {

        console.error("Login Error:", error.message);

        res.status(500).json({

            success: false,
            message: "Server error during login."

        });

    }

});
// =====================================
// USER PROFILE API
// =====================================

router.get("/profile", protect, async (req, res) => {

    try {

        // Find logged-in user
        const user = await User.findById(req.user.userId);

        // Check user exists
        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User not found."
            });

        }

        // Send user profile
        res.status(200).json({

            success: true,

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }

        });

    }

    catch (error) {

        console.error("Profile Error:", error.message);

        res.status(500).json({

            success: false,
            message: "Server error while fetching profile."

        });

    }

});
// Export Router
module.exports = router;