
const mongoose = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/User");
const Workspace = require("../models/Workspace");

// Check whether the logged-in user belongs to their active workspace
const hasActiveWorkspace = async (user) => {
    if (!user.workspace) {
        return false;
    }

    return await Workspace.exists({
        _id: user.workspace,
        "members.user": user._id
    });
};

// GET: Fetch tasks belonging to the logged-in user's workspace
const getTasks = async (req, res) => {
    try {
        if (!(await hasActiveWorkspace(req.user))) {
            return res.status(400).json({
                message: "Please select a valid workspace first."
            });
        }

        const tasks = await Task.find({
            workspace: req.user.workspace
        })
            .populate("assignee", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// POST: Create a new task
const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            project,
            assignee,
            priority,
            status,
            dueDate
        } = req.body;

        if (!(await hasActiveWorkspace(req.user))) {
            return res.status(400).json({
                message: "Please select a valid workspace first."
            });
        }

        if (!title || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required."
            });
        }

        // Ensure the assignee belongs to this workspace
        let assignedUser = null;

        if (assignee) {
            if (!mongoose.isValidObjectId(assignee)) {
                return res.status(400).json({
                    message: "Invalid assignee ID."
                });
            }

            const workspace = await Workspace.findOne({
                _id: req.user.workspace,
                "members.user": assignee
            });

            if (!workspace) {
                return res.status(400).json({
                    message: "Assignee is not a member of this workspace."
                });
            }

            assignedUser = await User.findById(assignee);

            if (!assignedUser) {
                return res.status(400).json({
                    message: "Assignee account does not exist."
                });
            }
        }

        const task = await Task.create({
            title: title.trim(),
            description,
            project,
            assignee: assignedUser ? assignedUser._id : null,
            priority,
            status,
            dueDate: dueDate || null,
            workspace: req.user.workspace,
            createdBy: req.user._id
        });

        const populatedTask = await Task.findById(task._id)
            .populate("assignee", "name email")
            .populate("createdBy", "name email");

        res.status(201).json({
            message: "Task created successfully.",
            task: populatedTask
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};


// PATCH: Update an existing task
const updateTask = async (req, res) => {
    try {
        // Validate active workspace first
        if (!(await hasActiveWorkspace(req.user))) {
            return res.status(400).json({
                message: "Please select a valid workspace first."
            });
        }

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid task ID."
            });
        }

        const allowedFields = [
            "title",
            "description",
            "project",
            "assignee",
            "priority",
            "status",
            "dueDate"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = req.body[field];
            }
        }

        if (updates.title !== undefined) {
            if (
                typeof updates.title !== "string" ||
                !updates.title.trim()
            ) {
                return res.status(400).json({
                    message: "Task title cannot be empty."
                });
            }

            updates.title = updates.title.trim();
        }

        if (updates.assignee) {
            if (!mongoose.isValidObjectId(updates.assignee)) {
                return res.status(400).json({
                    message: "Invalid assignee ID."
                });
            }

            // Check actual workspace membership
            const workspace = await Workspace.findOne({
                _id: req.user.workspace,
                "members.user": updates.assignee
            });

            if (!workspace) {
                return res.status(400).json({
                    message: "Assignee is not a member of this workspace."
                });
            }
        }

        if (updates.assignee === "") {
            updates.assignee = null;
        }

        if (updates.dueDate === "") {
            updates.dueDate = null;
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: id,
                workspace: req.user.workspace
            },
            { $set: updates },
            {
                { returnDocument: "after" },
                runValidators: true
            }
        )
            .populate("assignee", "name email")
            .populate("createdBy", "name email");

        if (!task) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        res.status(200).json({
            message: "Task updated successfully.",
            task
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};


// DELETE: Delete a task
const deleteTask = async (req, res) => {
    try {
        // Validate active workspace first
        if (!(await hasActiveWorkspace(req.user))) {
            return res.status(400).json({
                message: "Please select a valid workspace first."
            });
        }

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid task ID."
            });
        }

        const task = await Task.findOneAndDelete({
            _id: id,
            workspace: req.user.workspace
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        res.status(200).json({
            message: "Task deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getTasks,
    createTask,
    updateTask,
    deleteTask
};

