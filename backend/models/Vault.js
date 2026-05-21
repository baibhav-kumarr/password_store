const mongoose = require("mongoose");

const vaultSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    appName: {
        type: String,
        required: true
    },

    username: {
        type: String,
    },

    encryptedPassword: {
        type: String
    },

    audioUrl: {
        type: String
    },

    videoUrl: {
        type: String
    },

    pdfUrl: {
        type: String
    }

}, { timestamps: true });

module.exports = mongoose.model("Vault", vaultSchema);