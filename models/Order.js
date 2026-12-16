// =====================================
// KAVTECH - ORDER MODEL
// =====================================

const mongoose = require("mongoose");
const { randomUUID } = require("node:crypto");


// =====================================
// ORDER PRODUCT SCHEMA
// =====================================

const orderItemSchema = new mongoose.Schema({

    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    productName: {
        type: String,
        required: true,
        trim: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isInteger,
            message: "Quantity must be a whole number."
        }
    },

    image: {
        type: String,
        default: ""
    }

}, { _id: false });


// =====================================
// CUSTOMER SCHEMA
// =====================================

const customerSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        required: true,
        match: /^[0-9]{10}$/
    }

}, { _id: false });


// =====================================
// SHIPPING ADDRESS SCHEMA
// =====================================

const addressSchema = new mongoose.Schema({

    address: {
        type: String,
        required: true,
        trim: true
    },

    city: {
        type: String,
        required: true,
        trim: true
    },

    state: {
        type: String,
        required: true,
        trim: true
    },

    pincode: {
        type: String,
        required: true,
        match: /^[0-9]{6}$/
    }

}, { _id: false });


// =====================================
// MAIN ORDER SCHEMA
// =====================================

const orderSchema = new mongoose.Schema({

    orderNumber: {
        type: String,
        unique: true,
        default: () => `KAV-${randomUUID().toUpperCase()}`
    },

    customer: {
        type: customerSchema,
        required: true
    },

    shippingAddress: {
        type: addressSchema,
        required: true
    },

    items: {
        type: [orderItemSchema],
        required: true,
        default: undefined,
        validate: {
            validator: items =>
                Array.isArray(items) && items.length > 0,
            message: "An order must contain at least one product."
        }
    },

    subtotal: {
        type: Number,
        required: true,
        min: 0
    },

    deliveryFee: {
        type: Number,
        default: 0,
        min: 0
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    paymentMethod: {
        type: String,
        enum: ["COD"],
        default: "COD"
    },

    paymentStatus: {
        type: String,
        enum: ["Pending", "Paid", "Failed"],
        default: "Pending"
    },

    orderStatus: {
        type: String,
        enum: [
            "Placed",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ],
        default: "Placed"
    }

}, {
    timestamps: true
});


// =====================================
// EXPORT ORDER MODEL
// =====================================

module.exports =
    mongoose.models.Order ||
    mongoose.model("Order", orderSchema);