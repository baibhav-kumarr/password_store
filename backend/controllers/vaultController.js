const Vault = require("../models/Vault.js");
const User = require("../models/User.js");

const bcrypt = require("bcryptjs");
const {
    encryptPassword,
    decryptPassword
} = require("../utils/encryption");

// Add Password
const addPassword = async (req, res) => {
    try {
        const { appName, username, password } = req.body;

        // Encrypt Password
        const encryptedPassword = encryptPassword(password);

        // Save Data
        const newVault = new Vault({
            userId: req.user.id,
            appName,
            username,
            encryptedPassword
        });

        await newVault.save();

        res.status(201).json({
            message: "Password Saved Successfully"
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
