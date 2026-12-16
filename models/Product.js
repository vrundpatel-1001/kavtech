// =====================================
// KAVTECH - PRODUCT MODEL
// =====================================

// Import Mongoose
const mongoose = require("mongoose");


// =====================================
// PRODUCT SCHEMA
// =====================================

const productSchema = new mongoose.Schema({

    // Product Name
    productName: {
        type: String,
        required: true,
        trim: true
    },

    // Product Description
    description: {
        type: String,
        required: true,
        trim: true
    },

    // Current Selling Price
    price: {
        type: Number,
        required: true,
        min: 0
    },

    // Original Price
    originalPrice: {
        type: Number,
        default: null,
        min: 0
    },

    // Product Category
    category: {
        type: String,
        required: true,
        trim: true
    },

    // Product Brand
    brand: {
        type: String,
        required: true,
        trim: true
    },

    // Product Image URL
    image: {
        type: String,
        default: ""
    },

    // Product Rating
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },

    // Number of Reviews
    reviewCount: {
        type: Number,
        default: 0,
        min: 0
    },

    // Available Stock
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    }

}, {
    timestamps: true
});


// =====================================
// CREATE PRODUCT MODEL
// =====================================

const Product = mongoose.model("Product", productSchema);


// Export Product Model
module.exports = Product;