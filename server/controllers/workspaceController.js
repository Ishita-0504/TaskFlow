
const mongoose = require("mongoose");
const Workspace = require("../models/Workspace");
const User = require("../models/User");

// GET ALL WORKSPACES OF LOGGED-IN USER
exports.getMyWorkspaces = async (req, res) => {
    try {
        const workspaces = await Workspace.find({
            "members.user": req.user._id
        }).select("name owner members plan createdAt");

        const result = workspaces.map(workspace => {
            const membership = workspace.members.find(
                member =>
                    member.user.toString() ===
                    req.user._id.toString()
            );

            return {
                id: workspace._id,
                name: workspace.name,
                owner: workspace.owner,
                role: membership.role,
                plan: workspace.plan,
                createdAt: workspace.createdAt,
                isActive:
                    req.user.workspace?.toString() ===
                    workspace._id.toString()
            };
        });

        return res.status(200).json({
            workspaces: result
        });

    } catch (error) {
        console.error("Get workspaces error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch workspaces."
        });
    }
};


// CREATE A NEW WORKSPACE
exports.createWorkspace = async (req, res) => {
    let session;

    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Workspace name is required."
            });
        }

        session = await mongoose.startSession();

        let newWorkspace;

        await session.withTransaction(async () => {
            const workspaces = await Workspace.create(
                [{
                    name: name.trim(),
                    owner: req.user._id,
                    members: [{
                        user: req.user._id,
                        role: "owner"
                    }]
                }],
                { session }
            );

            newWorkspace = workspaces[0];

            // Make the new workspace active
            await User.findByIdAndUpdate(
                req.user._id,
                { workspace: newWorkspace._id },
                { session }
            );
        });

        return res.status(201).json({
            message: "Workspace created successfully.",
            workspace: {
                id: newWorkspace._id,
                name: newWorkspace.name,
                role: "owner",
                isActive: true
            }
        });

    } catch (error) {
        console.error("Create workspace error:", error.message);

        return res.status(500).json({
            message: "Unable to create workspace."
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};


// SWITCH ACTIVE WORKSPACE
exports.switchWorkspace = async (req, res) => {
    try {
        const { workspaceId } = req.body;

        if (!workspaceId ||
            !mongoose.Types.ObjectId.isValid(workspaceId)) {
            return res.status(400).json({
                message: "A valid workspace ID is required."
            });
        }

        // User must be a member of the requested workspace
        const workspace = await Workspace.findOne({
            _id: workspaceId,
            "members.user": req.user._id
        });

        if (!workspace) {
            return res.status(403).json({
                message: "You are not a member of this workspace."
            });
        }

        const membership = workspace.members.find(
            member =>
                member.user.toString() ===
                req.user._id.toString()
        );

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { workspace: workspace._id },
            {{ returnDocument: "after" } }
        );

        return res.status(200).json({
            message: "Workspace switched successfully.",
            workspace: {
                id: workspace._id,
                name: workspace.name,
                role: membership.role
            },
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                workspaceId: workspace._id
            }
        });

    } catch (error) {
        console.error("Switch workspace error:", error.message);

        return res.status(500).json({
            message: "Unable to switch workspace."
        });
    }
};
