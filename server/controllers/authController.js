
const mongoose = require("mongoose");
const crypto = require("crypto");

const User = require("../models/User");
const Workspace = require("../models/Workspace");
const WorkspaceInvitation = require("../models/WorkspaceInvitation");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};


// REGISTER NEW USER
exports.registerUser = async (req, res) => {
    let session;

    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.toLowerCase().trim();

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        session = await mongoose.startSession();

        let registeredUser;
        let newWorkspace;

        await session.withTransaction(async () => {

            // Create user
            const users = await User.create(
                [{
                    name: cleanName,
                    email: cleanEmail,
                    password: hashedPassword,
                    role: "user",
                    workspace: null
                }],
                { session }
            );

            registeredUser = users[0];

            // Create personal workspace
            const workspaces = await Workspace.create(
                [{
                    name: `${cleanName}'s Workspace`,
                    owner: registeredUser._id,
                    members: [{
                        user: registeredUser._id,
                        role: "owner"
                    }]
                }],
                { session }
            );

            newWorkspace = workspaces[0];

            // Set newly created workspace as active workspace
            registeredUser.workspace = newWorkspace._id;

            await registeredUser.save({ session });
        });

        const token = generateToken(registeredUser._id);

        return res.status(201).json({
            message: "Account created successfully.",
            token,
            user: {
                id: registeredUser._id,
                name: registeredUser.name,
                email: registeredUser.email,
                role: registeredUser.role,
                workspaceId: newWorkspace._id,
                workspaceName: newWorkspace.name
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Unable to register user."
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};


// REGISTER OR JOIN THROUGH WORKSPACE INVITATION
exports.registerInvitedUser = async (req, res) => {
    let session;

    try {
        const {
            name,
            email,
            password,
            invitationToken
        } = req.body;

        if (!email || !password || !invitationToken) {
            return res.status(400).json({
                message: "Please provide email, password and invitation token."
            });
        }

        const cleanName =
            typeof name === "string" ? name.trim() : "";

        const cleanEmail = email.toLowerCase().trim();

        if (
            typeof password !== "string" ||
            password.length < 8
        ) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        // Hash invitation token
        const tokenHash = crypto
            .createHash("sha256")
            .update(invitationToken)
            .digest("hex");

        session = await mongoose.startSession();

        let registeredUser;
        let workspaceName;
        let isNewUser = false;

        await session.withTransaction(async () => {

            // Find valid invitation
            const invitation = await WorkspaceInvitation.findOne({
                tokenHash,
                status: "pending",
                expiresAt: { $gt: new Date() }
            })
                .select("+tokenHash")
                .session(session);

            if (!invitation) {
                throw new Error("INVALID_INVITATION");
            }

            // Verify invited email
            if (invitation.email !== cleanEmail) {
                throw new Error("EMAIL_MISMATCH");
            }

            // Check whether the account already exists
            const existingUser = await User.findOne({
                email: cleanEmail
            })
                .select("+password")
                .session(session);

            // Find invited workspace
            const workspace = await Workspace.findById(
                invitation.workspace
            ).session(session);

            if (!workspace) {
                throw new Error("WORKSPACE_NOT_FOUND");
            }

            if (existingUser) {

                // Existing users must authenticate with their password
                const isMatch = await bcrypt.compare(
                    password,
                    existingUser.password
                );

                if (!isMatch) {
                    throw new Error("INVALID_PASSWORD");
                }

                // Prevent duplicate workspace membership
                const alreadyMember = workspace.members.some(
                    member =>
                        member.user.toString() ===
                        existingUser._id.toString()
                );

                if (alreadyMember) {
                    throw new Error("ALREADY_MEMBER");
                }

                registeredUser = existingUser;

            } else {

                // New accounts require a name
                if (!cleanName) {
                    throw new Error("NAME_REQUIRED");
                }

                const hashedPassword = await bcrypt.hash(
                    password,
                    12
                );

                const users = await User.create(
                    [{
                        name: cleanName,
                        email: cleanEmail,
                        password: hashedPassword,
                        role: "user",
                        workspace: workspace._id
                    }],
                    { session }
                );

                registeredUser = users[0];
                isNewUser = true;
            }

            // Add user to invited workspace with invitation role
            workspace.members.push({
                user: registeredUser._id,
                role: invitation.role
            });

            await workspace.save({ session });

            // Make invited workspace the user's active workspace.
            // Previous workspace memberships remain unchanged.
            registeredUser.workspace = workspace._id;

            await registeredUser.save({ session });

            workspaceName = workspace.name;

            // Mark invitation as accepted
            invitation.status = "accepted";

            await invitation.save({ session });
        });

        const token = generateToken(registeredUser._id);

        return res.status(200).json({
            message: isNewUser
                ? "Account created and invitation accepted successfully."
                : "Invitation accepted. You have joined the additional workspace.",
            token,
            user: {
                id: registeredUser._id,
                name: registeredUser.name,
                email: registeredUser.email,
                role: registeredUser.role,
                workspaceId: registeredUser.workspace,
                workspaceName
            }
        });

    } catch (error) {

        if (error.message === "INVALID_INVITATION") {
            return res.status(400).json({
                message: "Invalid, expired or already used invitation."
            });
        }

        if (error.message === "EMAIL_MISMATCH") {
            return res.status(400).json({
                message: "Please use the email address that received the invitation."
            });
        }

        if (error.message === "INVALID_PASSWORD") {
            return res.status(401).json({
                message: "Incorrect password for this existing account."
            });
        }

        if (error.message === "ALREADY_MEMBER") {
            return res.status(409).json({
                message: "You are already a member of this workspace."
            });
        }

        if (error.message === "NAME_REQUIRED") {
            return res.status(400).json({
                message: "Please provide your name to create an account."
            });
        }

        if (error.message === "WORKSPACE_NOT_FOUND") {
            return res.status(404).json({
                message: "The invited workspace no longer exists."
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error(
            "Invitation registration error:",
            error.message
        );

        return res.status(500).json({
            message: "Unable to complete invitation registration."
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};


// LOGIN USER
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password."
            });
        }

        const cleanEmail = email.toLowerCase().trim();

        // Password is excluded by default in User model
        const user = await User.findOne({
            email: cleanEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                workspaceId: user.workspace
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Unable to log in."
        });
    }
};


