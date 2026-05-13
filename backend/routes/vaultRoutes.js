const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware.js");



const {
    addPassword,
    getPasswords,
    deletePassword,
    showPassword
} = require("../controllers/vaultController");
router.post("/add", authMiddleware, addPassword);

router.get("/get", authMiddleware, getPasswords);

router.delete("/delete/:id", authMiddleware, deletePassword);

router.post("/show-password", authMiddleware, showPassword);

module.exports = router;
