
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createInvitation,
    getTeamMembers,
    getPendingInvitations,
    verifyInvitation,
    updateMemberRole,
    removeTeamMember
} = require("../controllers/teamController");

router.get("/verify-invitation/:token", verifyInvitation);

router.use(protect);

router.get("/members", getTeamMembers);
router.get("/invitations", getPendingInvitations);
router.post("/invite", createInvitation);

// Update a member's role
router.patch("/members/:userId/role", updateMemberRole);

// Remove a team member
router.delete("/members/:userId", removeTeamMember);

module.exports = router;
