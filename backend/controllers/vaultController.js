const Vault = require("../models/Vault.js");
const User = require("../models/User.js");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");
const bcrypt = require("bcryptjs");
const {
    encryptPassword,
    decryptPassword
} = require("../utils/encryption");

// Add Password
const addPassword = async (req, res) => {
    try {

        const { appName, username, password } = req.body;

        let encryptedPassword = "";
        let audioUrl = "";
        let videoUrl = "";
        let pdfUrl = "";

        // Encrypt password only if provided
        if (password) {
            encryptedPassword = encryptPassword(password);
        }

        // Upload file if exists
        if (req.file) {

            let resourceType = "auto";

            // PDF special handling
            if (req.file.mimetype === "application/pdf") {
                resourceType = "image";
            }

            const result = await new Promise((resolve, reject) => {

                const stream = cloudinary.uploader.upload_stream(
                    {
                        resource_type: resourceType
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );

                streamifier
                    .createReadStream(req.file.buffer)
                    .pipe(stream);

            });

            // Store correct URL
            if (req.file.mimetype.startsWith("audio")) {
                audioUrl = result.secure_url;
            }

            else if (req.file.mimetype.startsWith("video")) {
                videoUrl = result.secure_url;
            }

            else if (req.file.mimetype === "application/pdf") {
                pdfUrl = result.secure_url;
            }
        }

        // Save in MongoDB
        const newVault = new Vault({
            userId: req.user.id,
            appName,
            username,
            encryptedPassword,
            audioUrl,
            videoUrl,
            pdfUrl
        });

        await newVault.save();

        res.status(201).json({
            message: "Saved Successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};

// Get Passwords
const getPasswords = async (req, res) => {
    try {
        const passwords = await Vault.find({
            userId: req.user.id
        });

        res.status(200).json(passwords);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete Password
const deletePassword = async (req, res) => {
    try {
        await Vault.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Password Deleted Successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Show Password
const showPassword = async (req, res) => {
    try {
        const { vaultId, pin } = req.body;

        // Find User
        const user = await User.findById(req.user.id);

        // Compare PIN
        const isPinCorrect = await bcrypt.compare(
            pin,
            user.pin
        );

        if (!isPinCorrect) {
            return res.status(400).json({
                message: "Invalid PIN"
            });
        }

        // Find Vault Password
        const vaultData = await Vault.findById(vaultId);

        // Decrypt Password
        const originalPassword = decryptPassword(
            vaultData.encryptedPassword
        );

        res.status(200).json({
            password: originalPassword
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    addPassword,
    getPasswords,
    deletePassword,
    showPassword
};
