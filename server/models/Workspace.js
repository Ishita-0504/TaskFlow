
const mongoose = require("mongoose");

const workspaceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        members: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true
                },

                role: {
                    type: String,
                    enum: ["owner", "admin", "member"],
                    default: "member"
                },

                joinedAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ],

        plan: {
            type: String,
            enum: ["free", "pro", "enterprise"],
            default: "free"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Workspace", workspaceSchema);
