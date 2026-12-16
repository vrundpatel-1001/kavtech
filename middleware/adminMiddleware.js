// =====================================
// KAVTECH - ADMIN AUTHORIZATION
// =====================================

const User = require("../models/User");

const adminOnly = async (req, res, next) => {

    try {

        // Get logged-in user ID
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        // Find user and check role
        const user = await User.findById(userId).select("role");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        // Check Admin Permission
        if (user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin permission required."
            });
        }

        req.user.role = user.role;

        next();

    }

    catch (error) {

        console.error("Admin Authorization Error:", error);

        return res.status(500).json({
            success: false,
            message: "Authorization failed."
        });

    }

};

module.exports = adminOnly;