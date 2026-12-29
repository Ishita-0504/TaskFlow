
const crypto = require("crypto");
const mongoose = require("mongoose");
const transporter = require("../config/mailer");
const Workspace = require("../models/Workspace");
const WorkspaceInvitation = require("../models/WorkspaceInvitation");
const User = require("../models/User");


const sendInvitationEmail = async ({
    email,
    workspaceName,
    role,
    invitationLink,
    inviterName
}) => {
    const mailOptions = {
        from: `"TaskFlow" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: `You're invited to join ${workspaceName} on TaskFlow!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; color: #17243a;">
                <h1 style="color: #315efb;">You're invited to TaskFlow!</h1>

                <p>Hello,</p>

                <p>You have been invited to join
                <strong>${workspaceName}</strong> on TaskFlow.</p>

                <p><strong>Invited by:</strong> ${inviterName}</p>

                <p><strong>Your assigned role:</strong> ${role}</p>

                <a href="${invitationLink}"
                   style="display: inline-block; background: #315efb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 20px 0;">
                   Accept Invitation
                </a>

                <p>This invitation expires in 7 days.</p>

                <p>If you weren't expecting this invitation, you can ignore this email.</p>

                <p>Regards,<br/>TaskFlow Team</p>
            </div>
        `
    };

    return await transporter.sendMail(mailOptions);
};


// Helper: Get and validate active workspace
const getActiveWorkspace = async (user) => {
    if (!user.workspace) {
        return null;
    }

    return await Workspace.findOne({
        _id: user.workspace,
        "members.user": user._id
    });
};


// Create a team invitation

const createInvitation = async (req, res) => {
    try {
        const { email, role = "member" } = req.body;

        if (!email || !email.trim()) {
            return res.status(400).json({
                message: "Email address is required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        if (!["admin", "member"].includes(role)) {
            return res.status(400).json({
                message: "Invalid invitation role."
            });
        }

        const workspace = await getActiveWorkspace(req.user);

        if (!workspace) {
            return res.status(400).json({
                message: "Please select a valid workspace first."
            });
        }

        const membership = workspace.members.find(
            member =>
                member.user.toString() === req.user._id.toString()
        );

        if (!membership || !["owner", "admin"].includes(membership.role)) {
            return res.status(403).json({
                message: "Only workspace owners and admins can invite members."
            });
        }

        if (membership.role === "admin" && role === "admin") {
            return res.status(403).json({
                message: "Only workspace owners can invite admins."
            });
        }

        if (cleanEmail === req.user.email) {
            return res.status(400).json({
                message: "You cannot invite yourself."
            });
        }

        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            const alreadyMember = workspace.members.some(
                member =>
                    member.user.toString() === existingUser._id.toString()
            );

            if (alreadyMember) {
                return res.status(409).json({
                    message: "This user is already a workspace member."
                });
            }
        }

        const existingInvitation = await WorkspaceInvitation.findOne({
            email: cleanEmail,
            workspace: workspace._id,
            status: "pending",
            expiresAt: { $gt: new Date() }
        });

        if (existingInvitation) {
            return res.status(409).json({
                message: "A pending invitation already exists for this email."
            });
        }

        // Get the inviter's actual name
        const inviter = await User.findById(req.user._id).select("name email");

        const inviterName =
            inviter?.name || inviter?.email || "TaskFlow Admin";

        const rawToken = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto
            .createHash("sha256")
            .update(rawToken)
            .digest("hex");

        const invitation = await WorkspaceInvitation.create({
            email: cleanEmail,
            workspace: workspace._id,
            invitedBy: req.user._id,
            role,
            tokenHash,
            expiresAt: new Date(
                Date.now() + 7 * 24 * 60 * 60 * 1000
            )
        });

        const invitationLink =
            `${process.env.CLIENT_URL.replace(/\/$/, "")}/accept-invitation/${rawToken}`;

        try {
            await sendInvitationEmail({
                email: cleanEmail,
                workspaceName: workspace.name,
                role,
                invitationLink,
                inviterName
            });
        } catch (emailError) {
            console.error("Invitation email failed:", emailError.message);

            await WorkspaceInvitation.findByIdAndDelete(invitation._id);

            return res.status(502).json({
                message: "Invitation email could not be sent. Please try again."
            });
        }

        return res.status(201).json({
            message: "Invitation created successfully.",
            invitation: {
                id: invitation._id,
                email: invitation.email,
                role: invitation.role,
                expiresAt: invitation.expiresAt,
                status: invitation.status
            },
            invitationToken: rawToken
        });

    } catch (error) {
        console.error("Create invitation error:", error.message);

        return res.status(500).json({
            message: "Unable to create invitation."
        });
    }
};


// Get all workspace members
const getTeamMembers = async (req, res) => {
    try {
        const workspace = await getActiveWorkspace(req.user);

        if (!workspace) {
            return res.status(400).json({
                message: "Please select a valid workspace first."
            });
        }

        await workspace.populate("members.user", "name email");

        return res.status(200).json({
            workspace: {
                id: workspace._id,
                name: workspace.name,
                members: workspace.members
                    .filter(member => member.user)
                    .map(member => ({
                        userId: member.user._id,
                        name: member.user.name,
                        email: member.user.email,
                        role: member.role,
                        joinedAt: member.joinedAt
                    }))
            }
        });

    } catch (error) {
        console.error("Get team members error:", error.message);

        return res.status(500).json({
            message: "Unable to retrieve team members."
        });
    }
};


// Get pending workspace invitations
const getPendingInvitations = async (req, res) => {
    try {
        const workspace = await getActiveWorkspace(req.user);

        if (!workspace) {
            return res.status(400).json({
                message: "Please select a valid workspace first."
            });
        }

        const invitations = await WorkspaceInvitation.find({
            workspace: workspace._id,
            status: "pending",
            expiresAt: { $gt: new Date() }
        })
            .select("-tokenHash")
            .populate("invitedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            invitations
        });

    } catch (error) {
        console.error("Get invitations error:", error.message);

        return res.status(500).json({
            message: "Unable to retrieve invitations."
        });
    }
};


// Verify a workspace invitation
const verifyInvitation = async (req, res) => {
    try {
        const { token } = req.params;

        if (!token) {
            return res.status(400).json({
                message: "Invitation token is required."
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const invitation = await WorkspaceInvitation.findOne({
            tokenHash,
            status: "pending",
            expiresAt: { $gt: new Date() }
        }).populate("workspace", "name");

        if (!invitation || !invitation.workspace) {
            return res.status(400).json({
                message: "This invitation is invalid, expired or already used."
            });
        }

        return res.status(200).json({
            message: "Invitation is valid.",
            invitation: {
                email: invitation.email,
                role: invitation.role,
                workspaceName: invitation.workspace.name,
                expiresAt: invitation.expiresAt
            }
        });

    } catch (error) {
        console.error("Verify invitation error:", error.message);

        return res.status(500).json({
            message: "Unable to verify invitation."
        });
    }
};


// Change a team member's role (Owner only)
const updateMemberRole = async (req, res) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid member ID."
            });
        }

        if (!["admin", "member"].includes(role)) {
            return res.status(400).json({
                message: "Role must be admin or member."
            });
        }

        const workspace = await getActiveWorkspace(req.user);

        if (!workspace) {
            return res.status(400).json({
                message: "Please select a valid workspace first."
            });
        }

        const currentMembership = workspace.members.find(
            member =>
                member.user.toString() === req.user._id.toString()
        );

        const isOwner =
            currentMembership?.role === "owner" &&
            workspace.owner.toString() === req.user._id.toString();

        if (!isOwner) {
            return res.status(403).json({
                message: "Only the workspace owner can change member roles."
            });
        }

        const targetMembership = workspace.members.find(
            member => member.user.toString() === userId
        );

        if (!targetMembership) {
            return res.status(404).json({
                message: "Team member not found."
            });
        }

        if (
            targetMembership.role === "owner" ||
            workspace.owner.toString() === userId
        ) {
            return res.status(403).json({
                message: "The workspace owner's role cannot be changed."
            });
        }

        targetMembership.role = role;

        await workspace.save();

        return res.status(200).json({
            message: "Member role updated successfully.",
            userId,
            role
        });

    } catch (error) {
        console.error("Update member role error:", error.message);

        return res.status(500).json({
            message: "Unable to update member role."
        });
    }
};


// Remove a team member
const removeTeamMember = async (req, res) => {
    let session;

    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid member ID."
            });
        }

        if (userId === req.user._id.toString()) {
            return res.status(400).json({
                message: "You cannot remove yourself using this action."
            });
        }

        if (!req.user.workspace) {
            return res.status(400).json({
                message: "Please select a valid workspace first."
            });
        }

        session = await mongoose.startSession();

        await session.withTransaction(async () => {

            const workspace = await Workspace.findOne({
                _id: req.user.workspace,
                "members.user": req.user._id
            }).session(session);

            if (!workspace) {
                throw new Error("WORKSPACE_NOT_FOUND");
            }

            const currentMembership = workspace.members.find(
                member =>
                    member.user.toString() === req.user._id.toString()
            );

            const targetMembership = workspace.members.find(
                member => member.user.toString() === userId
            );

            if (!currentMembership) {
                throw new Error("NOT_A_WORKSPACE_MEMBER");
            }

            if (!targetMembership) {
                throw new Error("TARGET_NOT_FOUND");
            }

            const isOwner =
                currentMembership.role === "owner" &&
                workspace.owner.toString() === req.user._id.toString();

            const isAdmin = currentMembership.role === "admin";

            if (!isOwner && !isAdmin) {
                throw new Error("PERMISSION_DENIED");
            }

            if (
                targetMembership.role === "owner" ||
                workspace.owner.toString() === userId
            ) {
                throw new Error("CANNOT_REMOVE_OWNER");
            }

            if (isAdmin && targetMembership.role !== "member") {
                throw new Error("ADMIN_CAN_REMOVE_MEMBERS_ONLY");
            }

            // Remove membership only from this workspace
            workspace.members.pull({
                user: new mongoose.Types.ObjectId(userId)
            });

            await workspace.save({ session });

            // Find the removed user's account
            const targetUser = await User.findById(userId).session(session);

            if (targetUser) {

                // Only change their active workspace if it was
                // the workspace they have just been removed from.
                if (
                    targetUser.workspace &&
                    targetUser.workspace.toString() ===
                    workspace._id.toString()
                ) {

                    // Find another workspace they belong to
                    const anotherWorkspace = await Workspace.findOne({
                        "members.user": targetUser._id,
                        _id: { $ne: workspace._id }
                    }).session(session);

                    targetUser.workspace = anotherWorkspace
                        ? anotherWorkspace._id
                        : null;

                    await targetUser.save({ session });
                }
            }
        });

        return res.status(200).json({
            message: "Team member removed successfully."
        });

    } catch (error) {
        const errors = {
            WORKSPACE_NOT_FOUND: [404, "Workspace not found."],
            NOT_A_WORKSPACE_MEMBER: [403, "You are not a workspace member."],
            TARGET_NOT_FOUND: [404, "Team member not found."],
            PERMISSION_DENIED: [403, "You do not have permission to remove members."],
            CANNOT_REMOVE_OWNER: [403, "The workspace owner cannot be removed."],
            ADMIN_CAN_REMOVE_MEMBERS_ONLY: [403, "Admins can remove regular members only."]
        };

        if (errors[error.message]) {
            return res.status(errors[error.message][0]).json({
                message: errors[error.message][1]
            });
        }

        console.error("Remove team member error:", error.message);

        return res.status(500).json({
            message: "Unable to remove team member."
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};


module.exports = {
    createInvitation,
    getTeamMembers,
    getPendingInvitations,
    verifyInvitation,
    updateMemberRole,
    removeTeamMember
};
