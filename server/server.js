const taskRoutes = require("./routes/taskRoutes");
const workspaceRoutes = require("./routes/workspaceRoutes");
const teamRoutes = require("./routes/teamRoutes");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const protect = require("./middleware/authMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/workspaces", workspaceRoutes);

// Protected test route

app.get("/api/auth/me", protect, async (req, res) => {
    try {
        let workspace = null;
        let workspaceRole = null;

        if (req.user.workspace) {
            const Workspace = require("./models/Workspace");

            workspace = await Workspace.findOne({
                _id: req.user.workspace,
                "members.user": req.user._id
            });

            if (workspace) {
                const membership = workspace.members.find(
                    member =>
                        member.user.toString() ===
                        req.user._id.toString()
                );

                workspaceRole = membership?.role || null;
            }
        }

        res.json({
            message: "Authenticated successfully",
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role,
                workspaceId: workspace?._id || null,
                workspaceName: workspace?.name || null,
                workspaceRole
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch user information."
        });
    }
});

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to TaskFlow API!",
        status: "Server is running successfully"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
            throw new Error("Missing environment configuration");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Atlas connected successfully!");

        app.listen(PORT, () => {
            console.log(`TaskFlow server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Connection failed:", error.message);
        process.exit(1);
    }
};

startServer();
