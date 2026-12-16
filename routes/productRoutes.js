// =====================================
// KAVTECH - PRODUCT ROUTES
// =====================================

// Import Express
const express = require("express");

// Import Mongoose
const mongoose = require("mongoose");

// Import Product Model
const Product = require("../models/Product");

// Import Authentication Middleware
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// Initialize Router
const router = express.Router();


// =====================================
// GET ALL PRODUCTS
// =====================================

router.get("/", async (req, res) => {

    try {

        const products = await Product.find().sort({
            createdAt: -1
        });

        res.status(200).json({

            success: true,
            count: products.length,
            products: products

        });

    }

    catch (error) {

        console.error("Fetch Products Error:", error);

        res.status(500).json({

            success: false,
            message: "Server error while fetching products."

        });

    }

});


// =====================================
// GET SINGLE PRODUCT
// =====================================

router.get("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                success: false,
                message: "Invalid product ID."

            });

        }

        const product = await Product.findById(id);

        if (!product) {

            return res.status(404).json({

                success: false,
                message: "Product not found."

            });

        }

        res.status(200).json({

            success: true,
            product: product

        });

    }

    catch (error) {

        console.error("Fetch Product Error:", error.message);

        res.status(500).json({

            success: false,
            message: "Server error while fetching product."

        });

    }

});


// =====================================
// ADD NEW PRODUCT
// =====================================

router.post("/", protect, adminOnly, async (req, res) => {

    try {

       const {
    productName,
    description,
    price,
    originalPrice,
    category,
    brand,
    image,
    rating,
    reviewCount,
    stock
            } = req.body;


        // Check required fields
        if (
            !productName ||
            !description ||
            price === undefined ||
            !category ||
            !brand
        ) {

            return res.status(400).json({

                success: false,
                message: "Please provide all required product details."

            });

        }


        // Create Product
        const product = await Product.create({

                productName,
                description,
                price,
                originalPrice,
                category,
                brand,
                image,
                rating,
                reviewCount,
                stock

                });


        res.status(201).json({

            success: true,
            message: "Product added successfully!",
            product: product

        });

    }

    catch (error) {

        console.error("Add Product Error:", error.message);

        res.status(400).json({

            success: false,
            message: "Unable to add product. Please check the details."

        });

    }

});


// =====================================
// UPDATE PRODUCT
// =====================================

router.put("/:id", protect, adminOnly, async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                success: false,
                message: "Invalid product ID."

            });

        }


        // Allow only approved product fields
        const allowedFields = [
    "productName",
    "description",
    "price",
    "originalPrice",
    "category",
    "brand",
    "image",
    "rating",
    "reviewCount",
    "stock"
];

        const updates = {};

        for (const field of allowedFields) {

            if (req.body[field] !== undefined) {

                updates[field] = req.body[field];

            }

        }


        if (Object.keys(updates).length === 0) {

            return res.status(400).json({

                success: false,
                message: "Please provide product details to update."

            });

        }


        const product = await Product.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );


        if (!product) {

            return res.status(404).json({

                success: false,
                message: "Product not found."

            });

        }


        res.status(200).json({

            success: true,
            message: "Product updated successfully!",
            product: product

        });

    }

    catch (error) {

        console.error("Update Product Error:", error.message);

        res.status(400).json({

            success: false,
            message: "Unable to update product. Please check the details."

        });

    }

});


// =====================================
// DELETE PRODUCT
// =====================================

router.delete("/:id", protect, adminOnly, async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                success: false,
                message: "Invalid product ID."

            });

        }


        const product = await Product.findByIdAndDelete(id);


        if (!product) {

            return res.status(404).json({

                success: false,
                message: "Product not found."

            });

        }


        res.status(200).json({

            success: true,
            message: "Product deleted successfully!"

        });

    }

    catch (error) {

        console.error("Delete Product Error:", error.message);

        res.status(500).json({

            success: false,
            message: "Server error while deleting product."

        });

    }

});


// =====================================
// EXPORT ROUTER
// =====================================

module.exports = router;