// =====================================
// KAVTECH - USER MODEL
// =====================================

// Import Mongoose
const mongoose = require("mongoose");

// Import bcryptjs
const bcrypt = require("bcryptjs");


// =====================================
// USER SCHEMA
// =====================================

const userSchema = new mongoose.Schema({

    // User Name
    name: {
        type: String,
        required: true,
        trim: true
    },

    // User Email
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    // User Password
    password: {
    type: String,
    required: true,
    minlength: 8
},

// User Role
role: {
    type: String,
    enum: ["customer", "admin"],
    default: "customer"
}

}, {
    timestamps: true
});


// =====================================
// PASSWORD HASHING
// =====================================

userSchema.pre("save", async function() {

    // Check whether password has changed
    if (!this.isModified("password")) {
        return;
    }

    // Hash password
    this.password = await bcrypt.hash(this.password, 12);

});


// =====================================
// PASSWORD COMPARISON
// =====================================

userSchema.methods.comparePassword = async function(candidatePassword) {

    return await bcrypt.compare(candidatePassword, this.password);

};


// =====================================
// CREATE USER MODEL
// =====================================

const User = mongoose.model("User", userSchema);


// Export User Model
module.exports = User;