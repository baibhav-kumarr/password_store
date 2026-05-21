const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware.js");
const {
    addPassword,
    getPasswords,
    deletePassword,
    showPassword
} = require("../controllers/vaultController");

const upload = require("../middleware/uploadMiddleware.js")
router.post("/add",authMiddleware,upload.single("file"),addPassword);
router.get("/get", authMiddleware, getPasswords);
router.delete("/delete/:id", authMiddleware, deletePassword);
router.post("/show-password", authMiddleware, showPassword);
module.exports = router;
