// DNS Configuration
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
// =====================================
// KAVTECH - PRODUCT SEEDING
// =====================================

// Load Environment Variables
require("dotenv").config();

// Import Mongoose
const mongoose = require("mongoose");

// Import Database Connection
const connectDB = require("../config/db");

// Import Product Model
const Product = require("../models/Product");


// =====================================
// TRENDING PRODUCT DATA
// =====================================

const products = [

    // -------- LAPTOPS --------

    {
        productName: "Apple MacBook Neo",
        description: "Apple MacBook Neo laptop for everyday productivity and entertainment.",
        price: 74263,
        originalPrice: 79900,
        category: "Laptops",
        brand: "Apple",
        image:"/assets/products/apple-macbook-neo.jpg",
        stock: 8
    },

    {
        productName: "HP Victus 15 Gaming Laptop",
        description: "HP Victus 15 gaming laptop designed for gaming and everyday computing.",
        price: 118408,
        originalPrice: 192984,
        category: "Laptops",
        brand: "HP",
        image: "/assets/products/hp-victus-15-fa2303tx.jpg",
        stock: 10
    },

    {
        productName: "HP OMEN 16 Gaming Laptop",
        description: "HP OMEN 16 gaming laptop designed for demanding games and performance.",
        price: 183808,
        originalPrice: 308266,
        category: "Laptops",
        brand: "HP",
        image: "/assets/products/hp-omen-16-am0076tx.avif",
        stock: 5
    },


    // -------- EARBUDS --------

    {
        productName: "Realme Buds Air 8",
        description: "Wireless TWS earbuds featuring active noise cancellation.",
        price: 3999,
        originalPrice: 5299,
        category: "Audio & Soundbars",
        brand: "Realme",
        image: "/assets/products/realme-buds-air-8.png",
        stock: 20
    },

    {
        productName: "OnePlus Buds 4",
        description: "Wireless earbuds designed for immersive music and everyday listening.",
        price: 6099,
        originalPrice: 6499,
        category: "Audio & Soundbars",
        brand: "OnePlus",
        image: "/assets/products/oneplus-buds-4.jpg",
        stock: 15
    },

    {
        productName: "Realme Buds T500 Pro",
        description: "Wireless TWS earbuds with 12.4mm drivers and active noise cancellation.",
        price: 3199,
        originalPrice: 4299,
        category: "Audio & Soundbars",
        brand: "Realme",
        image: "/assets/products/realme-buds-t500-pro.jpg",
        stock: 18
    },


    // -------- GAMING MONITORS --------

    {
        productName: "MSI MAG-275QF Gaming Monitor",
        description: "27-inch QHD gaming monitor featuring a 180Hz refresh rate.",
        price: 14349,
        originalPrice: 22999,
        category: "Gaming Monitors",
        brand: "MSI",
        image: "/assets/products/msi-mag-275qf.png",
        stock: 7
    },

    {
        productName: "Acer Nitro VG240Y X1",
        description: "24-inch IPS gaming monitor featuring a 200Hz refresh rate.",
        price: 9588,
        originalPrice: 12999,
        category: "Gaming Monitors",
        brand: "Acer",
        image: "/assets/products/acer-nitro-vg240y-x1.webp",
        stock: 9
    },

    {
        productName: "LG UltraGear 27GS60QC",
        description: "27-inch curved QHD gaming monitor featuring a 180Hz refresh rate.",
        price: 16999,
        originalPrice: 24999,
        category: "Gaming Monitors",
        brand: "LG",
        image: "/assets/products/lg-ultragear-27gs60qc-b.jpg",
        stock: 6
    },


    // -------- GAMING ACCESSORIES --------

    {
        productName: "Logitech G413 SE Mechanical Keyboard",
        description: "Full-size mechanical gaming keyboard with LED backlighting.",
        price: 5375,
        originalPrice: 8700,
        category: "PC Peripherals",
        brand: "Logitech",
        image: "/assets/products/logitech-g413-se-keyboard.png",
        stock: 12
    },

    {
        productName: "Logitech G502 X Gaming Mouse",
        description: "Wired gaming mouse with LIGHTFORCE hybrid switches.",
        price: 5310,
        originalPrice: 8395,
        category: "PC Peripherals",
        brand: "Logitech",
        image: "/assets/products/logitech-g502-x-mouse.png",
        stock: 10
    },

    {
        productName: "Redragon Kumara K552 RGB",
        description: "Compact mechanical gaming keyboard with RGB lighting.",
        price: 2999,
        originalPrice: 4490,
        category: "PC Peripherals",
        brand: "Redragon",
        image: "/assets/products/redragon-kumara-k552-rgb.png",
        stock: 15
    },


    // -------- SPEAKERS --------

    {
        productName: "JBL Go 4 Bluetooth Speaker",
        description: "Compact portable Bluetooth speaker with water and dust resistance.",
        price: 3299,
        originalPrice: 5499,
        category: "Audio & Soundbars",
        brand: "JBL",
        image: "/assets/products/jbl-go-4-speaker.png",
        stock: 20
    },


    // -------- SMART WEARABLES --------

    {
        productName: "Samsung Galaxy Watch 9 44mm",
        description: "Samsung Galaxy smartwatch with smart health and fitness features.",
        price: 40999,
        originalPrice: 41999,
        category: "Smart Wearables",
        brand: "Samsung",
        image: "/assets/products/samsung-galaxy-watch9-44mm.jpg",
        stock: 5
    }

];


// =====================================
// SEED PRODUCTS INTO DATABASE
// =====================================

const seedProducts = async () => {

    try {

        // Connect MongoDB
        await connectDB();

        console.log("Starting Product Seeding...");


        // Add or Update Products
        for (const product of products) {

            await Product.findOneAndUpdate(

                {
                    productName: product.productName,
                    brand: product.brand
                },

                {
                    $set: product
                },

                {
                    upsert: true,
                    new: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }

            );

        }


        // Count Total Products
        const totalProducts = await Product.countDocuments();


        console.log("--------------------------------");

        console.log("Products Seeded Successfully!");

        console.log("Products Added/Updated:", products.length);

        console.log("Total Products in Database:", totalProducts);

        console.log("--------------------------------");


    }

    catch (error) {

        console.error("Product Seeding Failed:", error.message);

        process.exitCode = 1;

    }

    finally {

        await mongoose.disconnect();

    }

};


// =====================================
// EXECUTE SEED FUNCTION
// =====================================

seedProducts();