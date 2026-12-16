// =====================================
// KAVTECH - AUTHENTICATION MIDDLEWARE
// =====================================

// Import JWT
const jwt = require("jsonwebtoken");


// =====================================
// VERIFY USER TOKEN
// =====================================

const protect = (req, res, next) => {

    try {

        // Get Authorization Header
        const authHeader = req.headers.authorization;

        // Check Token Availability
        if (!authHeader || !authHeader.startsWith("Bearer ")) {

            return res.status(401).json({

                success: false,
                message: "Access denied. No token provided."

            });

        }

        // Extract Token
        const token = authHeader.split(" ")[1];

        // Verify Token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Store User Information
        req.user = decoded;

        // Continue to Next Middleware or Route
        next();

    }

    catch (error) {

        return res.status(401).json({

            success: false,
            message: "Invalid or expired token."

        });

    }

};


// Export Middleware
module.exports = protect;