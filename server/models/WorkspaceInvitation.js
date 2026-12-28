
const mongoose = require("mongoose");

const workspaceInvitationSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace",
            required: true
        },

        invitedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        role: {
            type: String,
            enum: ["admin", "member"],
            default: "member"
        },

        tokenHash: {
            type: String,
            required: true,
            select: false
        },

        expiresAt: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "cancelled"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

workspaceInvitationSchema.index({ workspace: 1, email: 1, status: 1 });

module.exports = mongoose.model(
    "WorkspaceInvitation",
    workspaceInvitationSchema
);
