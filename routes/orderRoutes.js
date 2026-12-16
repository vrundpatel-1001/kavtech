// =====================================
// KAVTECH - ORDER ROUTES
// =====================================

const express = require("express");
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Product = require("../models/Product");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();


// =====================================
// CREATE NEW ORDER
// =====================================

router.post("/", async (req, res) => {

    try {

        const {
            customer,
            shippingAddress,
            items,
            paymentMethod
        } = req.body;


        // Validate Customer Details

        if (
            !customer ||
            !customer.fullName ||
            !customer.email ||
            !customer.phone
        ) {

            return res.status(400).json({
                success: false,
                message: "Please provide complete customer details."
            });

        }


        // Validate Delivery Address

        if (
            !shippingAddress ||
            !shippingAddress.address ||
            !shippingAddress.city ||
            !shippingAddress.state ||
            !shippingAddress.pincode
        ) {

            return res.status(400).json({
                success: false,
                message: "Please provide complete delivery address."
            });

        }


        // Validate Phone Number

        if (!/^[0-9]{10}$/.test(String(customer.phone))) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit mobile number."
            });

        }


        // Validate Email

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });

        }


        // Validate PIN Code

        if (!/^[0-9]{6}$/.test(String(shippingAddress.pincode))) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit PIN code."
            });

        }


        // Validate Cart Items

        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            items.length > 30
        ) {

            return res.status(400).json({
                success: false,
                message: "Your cart is empty or contains too many items."
            });

        }


        // COD Payment Only

        if (paymentMethod !== "COD") {

            return res.status(400).json({
                success: false,
                message: "Currently only Cash on Delivery is available."
            });

        }


        // Validate and combine duplicate product IDs

        const requestedItems = new Map();

        for (const item of items) {

            if (
                !item ||
                !mongoose.isValidObjectId(item.productId)
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID."
                });

            }

            const quantity = Number(item.quantity);

            if (
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > 99
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid product quantity."
                });

            }

            const id = String(item.productId);

            const updatedQuantity =
                (requestedItems.get(id) || 0) + quantity;

            if (updatedQuantity > 99) {

                return res.status(400).json({
                    success: false,
                    message: "Maximum quantity per product is 99."
                });

            }

            requestedItems.set(id, updatedQuantity);

        }


        // Fetch Actual Products from MongoDB

        const productIds = [...requestedItems.keys()];

        const databaseProducts = await Product.find({
            _id: { $in: productIds }
        });

        const productMap = new Map(
            databaseProducts.map(product => [
                product._id.toString(),
                product
            ])
        );


        // Verify Products and Calculate Subtotal

        const orderItems = [];

        let subtotal = 0;

        for (const [productId, quantity] of requestedItems) {

            const product = productMap.get(productId);

            if (!product) {

                return res.status(404).json({
                    success: false,
                    message: "One or more products are unavailable."
                });

            }


            // Basic Availability Check

            if (
                !Number.isInteger(Number(product.stock)) ||
                Number(product.stock) < quantity
            ) {

                return res.status(409).json({
                    success: false,
                    message: `${product.productName} has insufficient stock.`
                });

            }


            const itemTotal = product.price * quantity;

            subtotal += itemTotal;


            // Save Trusted Database Product Details

            orderItems.push({

                productId: product._id,

                productName: product.productName,

                price: product.price,

                quantity: quantity,

                image: product.image || ""

            });

        }


        // Delivery Charges

        const deliveryFee = 0;

        const totalAmount = subtotal + deliveryFee;


        // Create Order in MongoDB

        const order = new Order({

            customer: {

                fullName: customer.fullName.trim(),

                email: customer.email.trim(),

                phone: String(customer.phone)

            },

            shippingAddress: {

                address: shippingAddress.address.trim(),

                city: shippingAddress.city.trim(),

                state: shippingAddress.state.trim(),

                pincode: String(shippingAddress.pincode)

            },

            items: orderItems,

            subtotal: subtotal,

            deliveryFee: deliveryFee,

            totalAmount: totalAmount,

            paymentMethod: "COD",

            paymentStatus: "Pending",

            orderStatus: "Placed"

        });
                await order.save();
         // =====================================
// REDUCE PRODUCT STOCK
// =====================================

const stockUpdatedItems = [];

for (const item of orderItems) {

    const stockUpdate = await Product.updateOne(

        {
            _id: item.productId,
            stock: { $gte: item.quantity }
        },

        {
            $inc: { stock: -item.quantity }
        }

    );

    if (stockUpdate.modifiedCount !== 1) {

        // Restore stock already updated in this request

        for (const updatedItem of stockUpdatedItems) {

            await Product.updateOne(
                { _id: updatedItem.productId },
                { $inc: { stock: updatedItem.quantity } }
            );

        }

        await Order.findByIdAndDelete(order._id);

        return res.status(409).json({
            success: false,
            message: `${item.productName} has insufficient stock.`
        });

    }

    stockUpdatedItems.push(item);

}

        // Success Response

        res.status(201).json({

            success: true,

            message: "Order placed successfully!",

            order: {

                orderId: order._id,

                orderNumber: order.orderNumber,

                totalAmount: order.totalAmount,

                orderStatus: order.orderStatus

            }

        });

    }

    catch (error) {

        console.error("Create Order Error:", error);

        res.status(500).json({

            success: false,

            message: "Unable to place order. Please try again."

        });

    }

});


// =====================================
// EXPORT ROUTER
// =====================================
// =====================================
// GET ALL ORDERS - ADMIN ONLY
// =====================================

router.get("/", protect, adminOnly, async (req, res) => {

    try {

        const orders = await Order.find().sort({
            createdAt: -1
        });

        res.status(200).json({

            success: true,
            count: orders.length,
            orders

        });

    }

    catch (error) {

        console.error("Fetch Orders Error:", error);

        res.status(500).json({

            success: false,
            message: "Unable to fetch orders."

        });

    }

});

// =====================================
// UPDATE ORDER STATUS - ADMIN ONLY
// =====================================

router.patch("/:id/status", protect, adminOnly, async (req, res) => {

    try {

        const { status } = req.body;

        const allowedStatuses = [
            "Placed",
            "Processing",
            "Shipped",
            "Delivered"
        ];

        if (!mongoose.isValidObjectId(req.params.id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });

        }

        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });

        }

        // Find Order
        const order = await Order.findById(req.params.id);

        if (!order) {

            return res.status(404).json({
                success: false,
                message: "Order not found."
            });

        }

        // Update Order Status
        order.orderStatus = status;

        await order.save();

        // Verify Saved Status
        const verifiedOrder = await Order.findById(order._id);

        console.log(
            "UPDATED ORDER STATUS:",
            verifiedOrder.orderStatus
        );

        res.status(200).json({

            success: true,
            message: "Order status updated successfully!",
            order: verifiedOrder

        });

    }

    catch (error) {

        console.error("Update Order Status Error:", error);

        res.status(500).json({

            success: false,
            message: "Unable to update order status."

        });

    }

});

module.exports = router;