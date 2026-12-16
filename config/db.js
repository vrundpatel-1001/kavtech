// =====================================
// KAVTECH - DATABASE CONNECTION
// =====================================

// Import Mongoose
const mongoose = require("mongoose");


// =====================================
// CONNECT TO MONGODB
// =====================================

const connectDB = async () => {

    try {

        // Connect to MongoDB Atlas
        await mongoose.connect(process.env.MONGODB_URI, {
    family: 4
});

        console.log("MongoDB Connected Successfully!");

    }

    catch (error) {

    console.error("MongoDB Connection Failed - Full Details:");

    console.error("Error Message:", error.message);
    console.error("Cause:", error.cause?.message);

    if (error.reason?.servers) {
        for (const [host, server] of error.reason.servers) {
            console.error("MongoDB Server:", host);
            console.error("Server Error:", server.error?.message || server.type);
        }
    }

    process.exit(1);

}

};


// Export Database Function
module.exports = connectDB;