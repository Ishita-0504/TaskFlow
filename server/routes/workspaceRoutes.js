
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getMyWorkspaces,
    createWorkspace,
    switchWorkspace
} = require("../controllers/workspaceController");

// All workspace routes require authentication
router.use(protect);

// Get all workspaces of logged-in user
router.get("/", getMyWorkspaces);

// Create a new workspace
router.post("/", createWorkspace);

// Switch active workspace
router.patch("/switch", switchWorkspace);

module.exports = router;
