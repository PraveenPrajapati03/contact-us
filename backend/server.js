require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// 1. Middleware
app.use(cors());
app.use(express.json());

// 2. MongoDB Schema
const submissionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true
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
    },
    date: {
        type: Date,
        default: Date.now
    }
});

// 3. MongoDB Model
const Submission = mongoose.model(
    "Submission",
    submissionSchema
);

// 4. Health Check Route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Contact Form Backend is running!"
    });
});

// 5. Receive Form Data and Save in MongoDB
app.post("/submit", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Validate required fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof subject !== "string" ||
            typeof message !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !subject.trim() ||
            !message.trim()
        ) {
            return res.status(400).json({
                message: "Please fill all fields correctly!"
            });
        }

        // Create new submission
        const newSubmission = new Submission({
            name: name.trim(),
            email: email.trim(),
            subject: subject.trim(),
            message: message.trim()
        });

        // Save in MongoDB Atlas
        await newSubmission.save();

        console.log("New submission saved in MongoDB Atlas!");

        return res.status(201).json({
            message: "Data saved successfully!"
        });

    } catch (error) {
        console.error("Submission Error:", error);

        return res.status(500).json({
            message: "Server error! Unable to save data."
        });
    }
});

// 6. Connect MongoDB Atlas and Start Server
const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing!");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Atlas Connected Successfully!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server Startup Error:", error.message);
        process.exit(1);
    }
}

startServer();