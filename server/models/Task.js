
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        project: {
            type: String,
            default: "General"
        },

        assignee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        priority: {
            type: String,
            enum: ["Low", "Medium", "High", "Urgent"],
            default: "Medium"
        },

        status: {
            type: String,
            enum: ["To Do", "In Progress", "Under Review", "Completed"],
            default: "To Do"
        },

        dueDate: {
            type: Date,
            default: null
        },

        workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Workspace",
            required: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

// Helps retrieve tasks belonging to a particular workspace.
taskSchema.index({ workspace: 1, createdAt: -1 });

module.exports = mongoose.model("Task", taskSchema);
