

const express = require("express");
const router = express.Router();
const authController = require("../controllers/authcontroller");

const upload = require("../middlewares/upload");

// Routes
router.post("/register", upload.single("profileImage"), authController.register);
router.get("/verify-email/:token", authController.verifyEmail);
router.post("/login", authController.login);
router.post("/request-password-reset", authController.requestPasswordReset);
router.post("/reset-password/:token", authController.resetPassword);






module.exports = router;
