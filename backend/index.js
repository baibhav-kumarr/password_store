/***
 Code	Purpose
express	creates backend server
mongoose	connects MongoDB
cors	connects frontend and backend
dotenv	reads environment variables
express.json()	accepts JSON data
app.get()	test route
app.listen()	starts server  ***/


const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const authRoutes = require("./routes/authRoutes.js");
const vaultRoutes = require("./routes/vaultRoutes.js");

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/vault", vaultRoutes);

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected");
    })
    .catch((err) => {
        console.log(err);
    });


// Server Start
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
