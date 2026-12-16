// =====================================
// KAVTECH - CONTACT MESSAGE MODEL
// =====================================

const mongoose = require("mongoose");

// Contact Message Schema

const contactMessageSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },

    subject: {
        type: String,
        required: true,
        trim: true
    },

    message: {
        type: String,
        required: true,
        trim: true
    }

}, {
    timestamps: true
});

// Create Model

const ContactMessage = mongoose.model(
    "ContactMessage",
    contactMessageSchema
);

// Export Model

module.exports = ContactMessage;