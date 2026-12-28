const express = require("express");
const router = express.Router();

const {
    registerUser,
    registerInvitedUser,
    loginUser
} = require("../controllers/authController");

// Normal registration
router.post("/register", registerUser);

// Registration through workspace invitation
router.post("/register-invited", registerInvitedUser);

// Login
router.post("/login", loginUser);

module.exports = router;