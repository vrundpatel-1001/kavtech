// =====================================
// KAVTECH - CONTACT ROUTES
// =====================================

const express = require("express");
const router = express.Router();

const ContactMessage = require("../models/ContactMessage");


// =====================================
// POST - SUBMIT CONTACT MESSAGE
// =====================================

router.post("/", async (req, res) => {

    try {

        const { name, email, subject, message } = req.body;

        // Validate Required Fields

        if (!name || !email || !subject || !message) {

            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });

        }

        const cleanName = String(name).trim();
        const cleanEmail = String(email).trim().toLowerCase();
        const cleanSubject = String(subject).trim();
        const cleanMessage = String(message).trim();

        // Validate Field Lengths

        if (
            cleanName.length > 80 ||
            cleanEmail.length > 254 ||
            cleanSubject.length > 120 ||
            cleanMessage.length < 10 ||
            cleanMessage.length > 2000
        ) {

            return res.status(400).json({
                success: false,
                message: "Please check the length of your inputs."
            });

        }

        // Validate Email

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });

        }

        // Save Message to MongoDB

        const contact = new ContactMessage({

            name: cleanName,
            email: cleanEmail,
            subject: cleanSubject,
            message: cleanMessage

        });

        await contact.save();

        return res.status(201).json({

            success: true,
            message: "Your message has been sent successfully!"

        });

    }

    catch (error) {

        console.error("Contact Message Error:", error);

        return res.status(500).json({

            success: false,
            message: "Unable to send your message. Please try again."

        });

    }

});


// Export Router

module.exports = router;