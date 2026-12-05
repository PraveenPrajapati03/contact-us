
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// 1. MongoDB Schema
const submissionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

// 2. MongoDB Model
const Submission = mongoose.model(
    "Submission",
    submissionSchema
);

// 3. Receive form data and save in MongoDB
app.post("/submit", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                message: "Please fill all fields!"
            });
        }

        const newSubmission = new Submission({
            name,
            email,
            subject,
            message
        });

        await newSubmission.save();

        console.log("New submission saved in MongoDB Atlas!");

        res.status(201).json({
            message: "Data saved successfully!"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error!"
        });
    }
});

// 4. Get all submissions from MongoDB
app.get("/submissions", async (req, res) => {
    try {
        const submissions = await Submission.find().sort({
            date: -1
        });

        res.json(submissions);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Unable to fetch submissions"
        });
    }
});

// 5. Connect MongoDB Atlas and start server
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Atlas Connected Successfully!");

        app.listen(3000, () => {
            console.log("Server running on port 3000");
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error);
    });
