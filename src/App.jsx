import { Routes, Route } from "react-router-dom";
import AcceptInvitation from "./pages/AcceptInvitation";
import Auth from "./Auth";
import React, { useEffect, useMemo, useState } from "react";
import {
    LayoutDashboard, CheckSquare, FolderKanban, KanbanSquare,
    Users, CalendarDays, ChartNoAxesCombined, Settings,
    Search, Bell, Plus, ChevronDown, X, Menu, Command,
    Sparkles, LogOut, CircleCheck, ArrowUpRight,
    Clock3, AlertCircle, CheckCircle2, ListTodo,
    BriefcaseBusiness, Mail, ShieldCheck, UserRound,
    TrendingUp, CalendarCheck, Target
} from "lucide-react";

import Overview from "./pages/Overview";
import MyTasks from "./pages/MyTasks";
import Projects from "./pages/Projects";
import KanbanBoard from "./pages/KanbanBoard";

const API_URL = "http://localhost:5000/api";

const nav = [
    {
        label: "Workspace",
        items: [
            ["Overview", LayoutDashboard],
            ["My Tasks", CheckSquare],
            ["Projects", FolderKanban],
            ["Kanban Board", KanbanSquare]
        ]
    },
    {
        label: "Manage",
        items: [
            ["Team", Users],
            ["Calendar", CalendarDays],
            ["Reports", ChartNoAxesCombined]
        ]
    }
];

const STATUS_OPTIONS = [
    "To Do",
    "In Progress",
    "Under Review",
    "Completed"
];

function getInitials(name = "User") {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0])
        .join("")
        .toUpperCase();
}

function formatTask(task) {
    const assignee = task.assignee;
    const creator = task.createdBy;

    return {
        id: task._id,
        title: task.title,
        description: task.description || "",
        project: task.project || "General",
        assignee: assignee?.name || "Unassigned",
        assigneeId: assignee?._id || assignee || null,
        createdById: creator?._id || creator || null,
        initials: getInitials(assignee?.name || "Unassigned"),
        color: "purple",
        priority: task.priority || "Medium",
        dueDate: task.dueDate || null,
        status: task.status || "To Do"
    };
}

async function apiRequest(path, token, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

function parseLocalDate(value) {
    if (!value) return null;

    const datePart = String(value).slice(0, 10);
    const [year, month, day] = datePart.split("-").map(Number);

    if (!year || !month || !day) return null;

    return new Date(year, month - 1, day);
}

function formatDueDate(value) {
    const date = parseLocalDate(value);

    if (!date) return "Not set";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function isOverdue(task) {
    if (!task.dueDate || task.status === "Completed") return false;

    const due = parseLocalDate(task.dueDate);
    if (!due) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return due < today;
}

function Avatar({ initials, color = "blue", small = false }) {
    return (
        <span className={`avatar ${color} ${small ? "small" : ""}`}>
            {initials}
        </span>
    );
}

function MetricCard({ label, value, icon: Icon, color, subtitle }) {
    return (
        <div
            className="panel"
            style={{
                padding: "22px",
                display: "flex",
                alignItems: "center",
                gap: "15px",
                minWidth: 0
            }}
        >
            <div
                style={{
                    width: "46px",
                    height: "46px",
                    borderRadius: "12px",
                    background: color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0
                }}
            >
                <Icon size={21} color="#315b9a" />
            </div>

            <div style={{ minWidth: 0 }}>
                <p style={{ margin: "0 0 5px", color: "#718096", fontSize: "13px" }}>
                    {label}
                </p>

                <h2 style={{ margin: 0, fontSize: "25px", color: "#1c2940" }}>
                    {value}
                </h2>

                {subtitle && (
                    <p style={{ margin: "5px 0 0", color: "#8793a5", fontSize: "11px" }}>
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}

function ProgressBar({ value, color = "#477be8" }) {
    return (
        <div
            style={{
                width: "100%",
                height: "9px",
                borderRadius: "20px",
                background: "#edf1f7",
                overflow: "hidden"
            }}
        >
            <div
                style={{
                    width: `${Math.min(100, Math.max(0, value))}%`,
                    height: "100%",
                    background: color,
                    borderRadius: "20px",
                    transition: "width 0.3s ease"
                }}
            />
        </div>
    );
}

function App() {
    const [auth, setAuth] = useState(() => {
        const savedToken = localStorage.getItem("taskflow_token");
        const savedUser = localStorage.getItem("taskflow_user");

        if (savedToken && savedUser) {
            try {
                return {
                    token: savedToken,
                    user: JSON.parse(savedUser)
                };
            } catch {
                localStorage.removeItem("taskflow_token");
                localStorage.removeItem("taskflow_user");
            }
        }

        return null;
    });

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [active, setActive] = useState("Overview");
    const [query, setQuery] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [mobileNav, setMobileNav] = useState(false);
    const [toast, setToast] = useState("");

    // Workspace management states
    const [workspaces, setWorkspaces] = useState([]);
    const [workspaceLoading, setWorkspaceLoading] = useState(false);
    const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);
    const [switchingWorkspace, setSwitchingWorkspace] = useState(false);

    // Fetch all workspaces of the logged-in user
    useEffect(() => {
      const fetchWorkspaces = async () => {
        try {
            setWorkspaceLoading(true);

            const token = localStorage.getItem("taskflow_token");

            const response = await fetch(
                "http://localhost:5000/api/workspaces",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch workspaces.");
            }

            setWorkspaces(data.workspaces || []);

        } catch (error) {
            console.error("Fetch workspaces error:", error.message);
        } finally {
            setWorkspaceLoading(false);
        }
    };

    if (auth) {
        fetchWorkspaces();
    }
}, [auth]);

// Switch active workspace
const handleSwitchWorkspace = async (workspaceId) => {
    try {
        setSwitchingWorkspace(true);

        const token = localStorage.getItem("taskflow_token");

        const response = await fetch(
            "http://localhost:5000/api/workspaces/switch",
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ workspaceId })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to switch workspace.");
        }

        const updatedUser = {
            ...auth.user,
            workspaceId: data.workspace.id,
            workspaceName: data.workspace.name,
            workspaceRole: data.workspace.role
        };

        const updatedAuth = {
            ...auth,
            user: updatedUser
        };

        setAuth(updatedAuth);
        localStorage.setItem("taskflow_user", JSON.stringify(updatedUser));

        setWorkspaces(prev =>
            prev.map(workspace => ({
                ...workspace,
                isActive: workspace.id === workspaceId
            }))
        );

        setShowWorkspaceMenu(false);

        window.location.reload();

    } catch (error) {
        console.error("Switch workspace error:", error.message);
        alert(error.message);
    } finally {
        setSwitchingWorkspace(false);
    }
};

// Create a new workspace
const handleCreateWorkspace = async () => {
    const name = window.prompt("Enter your new workspace name:");

    if (!name || !name.trim()) {
        return;
    }

    try {
        setWorkspaceLoading(true);

        const token = localStorage.getItem("taskflow_token");

        const response = await fetch(
            "http://localhost:5000/api/workspaces",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: name.trim()
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to create workspace.");
        }

        alert("Workspace created successfully!");

        window.location.reload();

    } catch (error) {
        console.error("Create workspace error:", error.message);
        alert(error.message);
    } finally {
        setWorkspaceLoading(false);
    }
};

    // Team management states
    const [teamMembers, setTeamMembers] = useState([]);
    const [teamInvitations, setTeamInvitations] = useState([]);
    const [teamLoading, setTeamLoading] = useState(false);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteRole, setInviteRole] = useState("member");
    const [inviting, setInviting] = useState(false);

    // Invitation link states
    const [inviteLink, setInviteLink] = useState("");
    const [linkCopied, setLinkCopied] = useState(false);

    const userName = auth?.user?.name || "User";
    const userInitials = getInitials(userName);
    const workspaceName =
        auth?.user?.workspaceName || `${userName}'s Workspace`;

    function handleLogin(data) {
        localStorage.setItem("taskflow_token", data.token);
        localStorage.setItem("taskflow_user", JSON.stringify(data.user));

        setAuth({
            token: data.token,
            user: data.user
        });
    }

    function handleLogout() {
        localStorage.removeItem("taskflow_token");
        localStorage.removeItem("taskflow_user");
        setAuth(null);
        setTasks([]);
        setTeamMembers([]);
        setTeamInvitations([]);
        setActive("Overview");
    }

    function notify(message) {
        setToast(message);
        window.setTimeout(() => setToast(""), 2600);
    }

    // Create a team invitation and generate its shareable link.
    async function sendInvitation(e) {
        e.preventDefault();

        if (!inviteEmail.trim() || inviting) return;

        setInviting(true);

        try {
            const data = await apiRequest("/team/invite", auth.token, {
                method: "POST",
                body: JSON.stringify({
                    email: inviteEmail.trim(),
                    role: inviteRole
                })
            });

            if (!data.invitationToken) {
                throw new Error(
                    "Invitation was created, but no invitation token was returned."
                );
            }

            const link =
                `${window.location.origin}/accept-invitation/${data.invitationToken}`;

            setInviteLink(link);
            setLinkCopied(false);

            notify("Invitation created successfully.");

            // Refresh team information.
            const [membersData, invitationsData] = await Promise.all([
                apiRequest("/team/members", auth.token),
                apiRequest("/team/invitations", auth.token)
            ]);

            setTeamMembers(membersData.workspace?.members || []);
            setTeamInvitations(invitationsData.invitations || []);

        } catch (error) {
            notify(error.message);
        } finally {
            setInviting(false);
        }
    }

    // Fetch workspace tasks from MongoDB.
    useEffect(() => {
        if (!auth?.token) {
            setTasks([]);
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function fetchTasks() {
            setLoading(true);

            try {
                const data = await apiRequest("/tasks", auth.token);
                console.log("Logged-in user:", auth.user);
                console.log("Fetched tasks:", data);
                if (!cancelled) {
                    setTasks(data.map(formatTask));
                }
            } catch (error) {
                if (!cancelled) {
                    notify(error.message);

                    if (
                        error.message.toLowerCase().includes("token") ||
                        error.message.toLowerCase().includes("authorized")
                    ) {
                        handleLogout();
                    }
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        fetchTasks();

        return () => {
            cancelled = true;
        };
    }, [auth?.token]);

    // Fetch team members and pending invitations.
    useEffect(() => {
        if (!auth?.token || active !== "Team") return;

        let cancelled = false;

        async function fetchTeamData() {
            setTeamLoading(true);

            try {
                const [membersData, invitationsData] = await Promise.all([
                    apiRequest("/team/members", auth.token),
                    apiRequest("/team/invitations", auth.token)
                ]);

                if (!cancelled) {
                    setTeamMembers(membersData.workspace?.members || []);
                    setTeamInvitations(invitationsData.invitations || []);
                }
            } catch (error) {
                if (!cancelled) {
                    notify(error.message);
                }
            } finally {
                if (!cancelled) {
                    setTeamLoading(false);
                }
            }
        }

        fetchTeamData();

        return () => {
            cancelled = true;
        };
    }, [auth?.token, active]);

    // Global search.
    const filteredTasks = useMemo(() => {
        return tasks.filter(task =>
            task.title.toLowerCase().includes(query.toLowerCase()) ||
            task.project.toLowerCase().includes(query.toLowerCase())
        );
    }, [tasks, query]);

    // Create task in MongoDB.
    async function addTask(task) {
        try {
            const data = await apiRequest("/tasks", auth.token, {
                method: "POST",
                body: JSON.stringify({
                    title: task.title,
                    description: task.description || "",
                    project: task.project,
                    assignee: auth.user.id,
                    priority: task.priority,
                    status: task.status,
                    dueDate: task.dueDate || null
                })
            });

            setTasks(prev => [formatTask(data.task), ...prev]);
            setShowModal(false);
            notify("Task created successfully");
        } catch (error) {
            notify(error.message);
        }
    }

    // Update task status in MongoDB.
    async function moveTask(id, status) {
        try {
            const data = await apiRequest(`/tasks/${id}`, auth.token, {
                method: "PATCH",
                body: JSON.stringify({ status })
            });

            setTasks(prev =>
                prev.map(task =>
                    task.id === id
                        ? { ...task, status: data.task?.status || status }
                        : task
                )
            );

            notify("Task status updated");
        } catch (error) {
            notify(error.message);
        }
    }

    // Delete task from MongoDB.
    async function deleteTask(id) {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            await apiRequest(`/tasks/${id}`, auth.token, {
                method: "DELETE"
            });

            setTasks(prev => prev.filter(task => task.id !== id));
            notify("Task deleted successfully");
        } catch (error) {
            notify(error.message);
        }
    }

    if (window.location.pathname.startsWith("/accept-invitation/")) {
     return (
          <Routes>
              <Route
                  path="/accept-invitation/:token"
                  element={<AcceptInvitation onLogin={handleLogin} />}
              />
          </Routes>
      );
    }

    if (!auth) return <Auth onLogin={handleLogin} />;

    const counts = {
        total: tasks.length,
        completed: tasks.filter(t => t.status === "Completed").length,
        progress: tasks.filter(t => t.status === "In Progress").length,
        overdue: tasks.filter(isOverdue).length,
        todo: tasks.filter(t => t.status === "To Do").length,
        review: tasks.filter(t => t.status === "Under Review").length
    };

    const activeProjects = new Set(
        tasks.map(task => task.project).filter(Boolean)
    ).size;

    const completionRate = counts.total
        ? Math.round((counts.completed / counts.total) * 100)
        : 0;

    const today = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const upcomingTasks = [...tasks]
        .filter(
            task =>
                task.dueDate &&
                !isOverdue(task) &&
                task.status !== "Completed"
        )
        .sort((a, b) =>
            parseLocalDate(a.dueDate) - parseLocalDate(b.dueDate)
        )
        .slice(0, 5);

    const overdueTasks = tasks.filter(isOverdue);

    const workspaceOwner = teamMembers.find(
        member => member.role === "owner"
    );

    // Page content changes according to sidebar selection.
    function renderPage() {
        if (loading) {
            return <div className="empty">Loading your tasks...</div>;
        }

        switch (active) {
            case "Overview":
                return (
                    <Overview
                        tasks={filteredTasks}
                        user={auth.user}
                        onDelete={deleteTask}
                        onAddTask={() => setShowModal(true)}
                    />
                );

            case "My Tasks":
                return (
                    <MyTasks
                        tasks={filteredTasks}
                        user={auth.user}
                        onDelete={deleteTask}
                        onAddTask={() => setShowModal(true)}
                        onMoveTask={moveTask}
                    />
                );

            case "Projects":
                return (
                    <Projects
                        tasks={filteredTasks}
                        onAddTask={() => setShowModal(true)}
                    />
                );

            case "Kanban Board":
                return (
                    <KanbanBoard
                        tasks={filteredTasks}
                        onMoveTask={moveTask}
                        onAddTask={() => setShowModal(true)}
                    />
                );

            // TEAM PAGE
            case "Team":
                return (
                    <div className="page-content">
                        <div className="welcome-row">
                            <div>
                                <h1>Team</h1>
                                <p>Manage the people and roles in your workspace.</p>
                            </div>

                            {["owner", "admin"].includes(
                              teamMembers.find(member => member.userId === auth.user.id)?.role
                            ) && (
                              <button
                                className="primary-button"
                                onClick={() => {
                                  setInviteLink("");
                                  setLinkCopied(false);
                                  setInviteEmail("");
                                  setInviteRole("member");
                                  setShowInviteModal(true);
                                }}
                              >
                                <Plus size={16} /> Invite Members
                              </button>
                            )}
                        </div>

                        {teamLoading ? (
                            <div
                                className="panel"
                                style={{
                                    marginTop: "28px",
                                    padding: "35px",
                                    textAlign: "center",
                                    color: "#718096"
                                }}
                            >
                                Loading team information...
                            </div>
                        ) : (
                            <>
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                                        gap: "20px",
                                        marginTop: "28px",
                                        marginBottom: "25px"
                                    }}
                                >
                                    <MetricCard
                                        label="Workspace Members"
                                        value={teamMembers.length}
                                        icon={Users}
                                        color="#eaf2ff"
                                        subtitle="Current workspace"
                                    />

                                    <MetricCard
                                        label="Workspace Owner"
                                        value={workspaceOwner ? 1 : 0}
                                        icon={ShieldCheck}
                                        color="#f3edff"
                                        subtitle="Account administrator"
                                    />

                                    <MetricCard
                                        label="Pending Invitations"
                                        value={teamInvitations.length}
                                        icon={Mail}
                                        color="#fff4e5"
                                        subtitle="Awaiting acceptance"
                                    />
                                </div>

                                {/* Workspace owner */}
                                <div
                                    className="panel"
                                    style={{
                                        padding: "25px",
                                        marginBottom: "24px"
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            flexWrap: "wrap",
                                            gap: "12px",
                                            marginBottom: "22px"
                                        }}
                                    >
                                        <div>
                                            <h2 style={{ margin: "0 0 6px" }}>
                                                Workspace Owner
                                            </h2>
                                            <p style={{ margin: 0, color: "#718096", fontSize: "13px" }}>
                                                The person responsible for this workspace.
                                            </p>
                                        </div>

                                        <span
                                            style={{
                                                padding: "7px 13px",
                                                borderRadius: "20px",
                                                background: "#f3edff",
                                                color: "#7042b8",
                                                fontSize: "12px",
                                                fontWeight: 700
                                            }}
                                        >
                                            OWNER
                                        </span>
                                    </div>

                                    {workspaceOwner ? (
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "16px",
                                                padding: "18px",
                                                background: "#f8faff",
                                                border: "1px solid #edf1f7",
                                                borderRadius: "12px",
                                                flexWrap: "wrap"
                                            }}
                                        >
                                            <Avatar
                                                initials={getInitials(workspaceOwner.name)}
                                                color="purple"
                                            />

                                            <div style={{ flex: 1, minWidth: "150px" }}>
                                                <h3
                                                    style={{
                                                        margin: "0 0 5px",
                                                        fontSize: "15px",
                                                        color: "#1c2940"
                                                    }}
                                                >
                                                    {workspaceOwner.name}
                                                </h3>

                                                <p
                                                    style={{
                                                        margin: 0,
                                                        fontSize: "13px",
                                                        color: "#718096"
                                                    }}
                                                >
                                                    {workspaceOwner.email}
                                                </p>
                                            </div>

                                            <span
                                                style={{
                                                    fontSize: "12px",
                                                    color: "#16a36a",
                                                    fontWeight: 600
                                                }}
                                            >
                                                ● Active
                                            </span>
                                        </div>
                                    ) : (
                                        <p style={{ color: "#718096" }}>
                                            Workspace owner information is unavailable.
                                        </p>
                                    )}
                                </div>

                                {/* Team members */}
                                <div
                                    className="panel"
                                    style={{ padding: "25px", marginBottom: "24px" }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            flexWrap: "wrap",
                                            gap: "12px",
                                            marginBottom: "20px"
                                        }}
                                    >
                                        <div>
                                            <h2 style={{ margin: "0 0 6px" }}>
                                                Team Members
                                            </h2>
                                            <p style={{ margin: 0, color: "#718096", fontSize: "13px" }}>
                                                People collaborating in your workspace.
                                            </p>
                                        </div>

                                        <span
                                            style={{
                                                background: "#eef4ff",
                                                color: "#315b9a",
                                                padding: "7px 12px",
                                                borderRadius: "8px",
                                                fontSize: "12px",
                                                fontWeight: 700
                                            }}
                                        >
                                            {teamMembers.length} Members
                                        </span>
                                    </div>

                                    {teamMembers.length === 0 ? (
                                        <div
                                            style={{
                                                textAlign: "center",
                                                padding: "35px 15px",
                                                background: "#f8faff",
                                                border: "1px dashed #d7e1ef",
                                                borderRadius: "12px"
                                            }}
                                        >
                                            <Users
                                                size={30}
                                                color="#477be8"
                                                style={{ marginBottom: "12px" }}
                                            />

                                            <h3 style={{ fontSize: "15px", color: "#263750", margin: "0 0 7px" }}>
                                                No team members yet
                                            </h3>

                                            <p style={{ fontSize: "13px", color: "#718096" }}>
                                                Your workspace members will appear here.
                                            </p>
                                        </div>
                                    ) : (
                                        <div>
                                            {teamMembers.map(member => (
                                                <div
                                                    key={member.userId}
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "15px",
                                                        padding: "17px 5px",
                                                        borderBottom: "1px solid #edf0f5",
                                                        flexWrap: "wrap"
                                                    }}
                                                >
                                                    <Avatar
                                                        initials={getInitials(member.name)}
                                                        color="purple"
                                                    />

                                                    <div style={{ flex: 1, minWidth: "150px" }}>
                                                        <strong
                                                            style={{
                                                                display: "block",
                                                                fontSize: "14px",
                                                                color: "#263750",
                                                                marginBottom: "5px"
                                                            }}
                                                        >
                                                            {member.name}
                                                        </strong>

                                                        <span style={{ fontSize: "12px", color: "#8793a5" }}>
                                                            {member.email}
                                                        </span>
                                                    </div>

                                                    <span
                                                        style={{
                                                            padding: "6px 11px",
                                                            borderRadius: "7px",
                                                            background: member.role === "owner"
                                                                ? "#f3edff"
                                                                : "#eef4ff",
                                                            color: member.role === "owner"
                                                                ? "#7042b8"
                                                                : "#315b9a",
                                                            fontSize: "11px",
                                                            fontWeight: 700,
                                                            textTransform: "capitalize"
                                                        }}
                                                    >
                                                        {member.role}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Pending invitations */}
                                <div
                                    className="panel"
                                    style={{ padding: "25px" }}
                                >
                                    <div style={{ marginBottom: "20px" }}>
                                        <h2 style={{ margin: "0 0 6px" }}>
                                            Pending Invitations
                                        </h2>
                                        <p style={{ margin: 0, color: "#718096", fontSize: "13px" }}>
                                            Invitations awaiting acceptance.
                                        </p>
                                    </div>

                                    {teamInvitations.length === 0 ? (
                                        <div
                                            style={{
                                                padding: "25px",
                                                textAlign: "center",
                                                background: "#f8faff",
                                                borderRadius: "10px",
                                                color: "#718096"
                                            }}
                                        >
                                            <Mail
                                                size={27}
                                                color="#477be8"
                                                style={{ marginBottom: "9px" }}
                                            />
                                            <p style={{ margin: 0 }}>
                                                No pending invitations.
                                            </p>
                                        </div>
                                    ) : (
                                        teamInvitations.map(invitation => (
                                            <div
                                                key={invitation._id}
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "space-between",
                                                    gap: "15px",
                                                    padding: "16px 5px",
                                                    borderBottom: "1px solid #edf0f5",
                                                    flexWrap: "wrap"
                                                }}
                                            >
                                                <div style={{ minWidth: "150px" }}>
                                                    <strong
                                                        style={{
                                                            display: "block",
                                                            color: "#263750",
                                                            fontSize: "14px",
                                                            marginBottom: "5px"
                                                        }}
                                                    >
                                                        {invitation.email}
                                                    </strong>

                                                    <span style={{ color: "#8793a5", fontSize: "12px" }}>
                                                        Invited by {invitation.invitedBy?.name || "Workspace member"}
                                                    </span>
                                                </div>

                                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                    <span
                                                        style={{
                                                            padding: "6px 10px",
                                                            background: "#eef4ff",
                                                            color: "#315b9a",
                                                            borderRadius: "7px",
                                                            fontSize: "11px",
                                                            fontWeight: 600,
                                                            textTransform: "capitalize"
                                                        }}
                                                    >
                                                        {invitation.role}
                                                    </span>

                                                    <span
                                                        style={{
                                                            padding: "6px 10px",
                                                            background: "#fff4e5",
                                                            color: "#a66a00",
                                                            borderRadius: "7px",
                                                            fontSize: "11px",
                                                            fontWeight: 600
                                                        }}
                                                    >
                                                        Pending
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                );

            // CALENDAR PAGE
            case "Calendar":
                return (
                    <div className="page-content">
                        <div className="welcome-row">
                            <div>
                                <h1>Calendar</h1>
                                <p>Stay organized and keep track of your task deadlines.</p>
                            </div>
                        </div>

                        <div className="panel" style={{ marginTop: "26px", padding: "24px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "13px", marginBottom: "23px" }}>
                                <div
                                    style={{
                                        width: "45px",
                                        height: "45px",
                                        borderRadius: "12px",
                                        background: "#eaf2ff",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center"
                                    }}
                                >
                                    <CalendarDays size={22} color="#477be8" />
                                </div>

                                <div>
                                    <h2 style={{ margin: "0 0 5px" }}>Your Schedule</h2>
                                    <p style={{ margin: 0, color: "#718096", fontSize: "13px" }}>
                                        {today}
                                    </p>
                                </div>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    flexWrap: "wrap",
                                    gap: "10px",
                                    padding: "13px 16px",
                                    background: "#f8faff",
                                    borderRadius: "10px",
                                    marginBottom: "18px"
                                }}
                            >
                                <span style={{ fontSize: "13px", color: "#526174" }}>
                                    Upcoming deadlines
                                </span>

                                <span
                                    style={{
                                        fontSize: "12px",
                                        fontWeight: 700,
                                        color: "#315b9a",
                                        background: "#eaf2ff",
                                        padding: "6px 10px",
                                        borderRadius: "7px"
                                    }}
                                >
                                    {upcomingTasks.length} Upcoming
                                </span>
                            </div>

                            {upcomingTasks.length === 0 ? (
                                <div style={{ textAlign: "center", padding: "35px 15px", color: "#8793a5" }}>
                                    <CalendarCheck size={30} style={{ marginBottom: "10px" }} />
                                    <p style={{ margin: 0 }}>No upcoming deadlines.</p>
                                </div>
                            ) : (
                                <div>
                                    {upcomingTasks.map(task => (
                                        <div
                                            key={task.id}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "15px",
                                                padding: "17px 5px",
                                                borderBottom: "1px solid #edf0f5",
                                                flexWrap: "wrap"
                                            }}
                                        >
                                            <div style={{ minWidth: "95px", display: "flex", alignItems: "center", gap: "8px", color: "#526174", fontSize: "12px" }}>
                                                <CalendarDays size={16} color="#477be8" />
                                                {formatDueDate(task.dueDate)}
                                            </div>

                                            <div style={{ flex: 1, minWidth: "140px" }}>
                                                <strong style={{ display: "block", fontSize: "14px", color: "#263750", marginBottom: "5px" }}>
                                                    {task.title}
                                                </strong>
                                                <span style={{ fontSize: "12px", color: "#8793a5" }}>
                                                    {task.project}
                                                </span>
                                            </div>

                                            <span
                                                style={{
                                                    padding: "6px 10px",
                                                    background: "#eef4ff",
                                                    color: "#315b9a",
                                                    borderRadius: "7px",
                                                    fontSize: "11px",
                                                    fontWeight: 600
                                                }}
                                            >
                                                {task.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="panel" style={{ marginTop: "24px", padding: "24px" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginBottom: "18px" }}>
                                <div>
                                    <h2 style={{ margin: "0 0 5px" }}>Overdue Tasks</h2>
                                    <p style={{ margin: 0, color: "#718096", fontSize: "13px" }}>
                                        Tasks that have passed their deadlines.
                                    </p>
                                </div>

                                <span style={{ padding: "7px 11px", background: "#fff0ed", color: "#d34432", borderRadius: "8px", fontSize: "12px", fontWeight: 700 }}>
                                    {overdueTasks.length} Overdue
                                </span>
                            </div>

                            {overdueTasks.length === 0 ? (
                                <div style={{ padding: "25px", textAlign: "center", background: "#f8faff", borderRadius: "10px", color: "#718096" }}>
                                    <CheckCircle2 size={26} color="#16a36a" style={{ marginBottom: "9px" }} />
                                    <p style={{ margin: 0 }}>You're all caught up. No overdue tasks!</p>
                                </div>
                            ) : (
                                overdueTasks.map(task => (
                                    <div
                                        key={task.id}
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: "15px",
                                            padding: "15px 5px",
                                            borderBottom: "1px solid #edf0f5",
                                            flexWrap: "wrap"
                                        }}
                                    >
                                        <div>
                                            <strong style={{ display: "block", fontSize: "14px", color: "#263750", marginBottom: "5px" }}>
                                                {task.title}
                                            </strong>
                                            <span style={{ fontSize: "12px", color: "#8793a5" }}>
                                                {task.project} · Due {formatDueDate(task.dueDate)}
                                            </span>
                                        </div>

                                        <span style={{ background: "#fff0ed", color: "#d34432", padding: "6px 10px", borderRadius: "7px", fontSize: "11px", fontWeight: 700 }}>
                                            Overdue
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                );

            // REPORTS PAGE
            case "Reports":
                return (
                    <div className="page-content">
                        <div className="welcome-row">
                            <div>
                                <h1>Reports & Analytics</h1>
                                <p>Understand your workspace performance and productivity.</p>
                            </div>
                        </div>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                                gap: "18px",
                                marginTop: "27px",
                                marginBottom: "25px"
                            }}
                        >
                            <MetricCard label="Total Tasks" value={counts.total} icon={ListTodo} color="#eaf2ff" />
                            <MetricCard label="Completed" value={counts.completed} icon={CheckCircle2} color="#e8f8ef" />
                            <MetricCard label="In Progress" value={counts.progress} icon={Clock3} color="#fff4e5" />
                            <MetricCard label="Overdue" value={counts.overdue} icon={AlertCircle} color="#fff0ed" />
                        </div>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                                gap: "22px",
                                marginBottom: "24px"
                            }}
                        >
                            <div className="panel" style={{ padding: "25px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "23px" }}>
                                    <div style={{ width: "42px", height: "42px", borderRadius: "11px", background: "#eaf2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <Target size={20} color="#477be8" />
                                    </div>
                                    <div>
                                        <h2 style={{ margin: "0 0 4px" }}>Task Completion</h2>
                                        <p style={{ margin: 0, fontSize: "12px", color: "#8793a5" }}>Overall completion rate</p>
                                    </div>
                                </div>

                                <div style={{ display: "flex", alignItems: "baseline", gap: "7px", marginBottom: "13px" }}>
                                    <span style={{ fontSize: "36px", fontWeight: 750, color: "#263750" }}>
                                        {completionRate}%
                                    </span>
                                    <span style={{ fontSize: "12px", color: "#8793a5" }}>completed</span>
                                </div>

                                <ProgressBar value={completionRate} />

                                <p style={{ fontSize: "12px", color: "#718096", margin: "13px 0 0" }}>
                                    {counts.completed} of {counts.total} tasks completed.
                                </p>
                            </div>

                            <div className="panel" style={{ padding: "25px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
                                    <div style={{ width: "42px", height: "42px", borderRadius: "11px", background: "#f3edff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <ChartNoAxesCombined size={20} color="#8056c7" />
                                    </div>
                                    <div>
                                        <h2 style={{ margin: "0 0 4px" }}>Task Distribution</h2>
                                        <p style={{ margin: 0, fontSize: "12px", color: "#8793a5" }}>Tasks by current status</p>
                                    </div>
                                </div>

                                {STATUS_OPTIONS.map((status, index) => {
                                    const value = tasks.filter(task => task.status === status).length;
                                    const percentage = counts.total ? (value / counts.total) * 100 : 0;
                                    const colors = ["#94a3b8", "#477be8", "#a78bdb", "#22a06b"];

                                    return (
                                        <div key={status} style={{ marginBottom: "17px" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "12px" }}>
                                                <span style={{ color: "#526174" }}>{status}</span>
                                                <strong style={{ color: "#263750" }}>{value}</strong>
                                            </div>
                                            <ProgressBar value={percentage} color={colors[index]} />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="panel" style={{ padding: "25px" }}>
                            <div style={{ marginBottom: "22px" }}>
                                <h2 style={{ margin: "0 0 5px" }}>Workspace Summary</h2>
                                <p style={{ margin: 0, color: "#8793a5", fontSize: "13px" }}>
                                    A snapshot of your current workspace activity.
                                </p>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "18px" }}>
                                {[
                                    ["Active Projects", activeProjects, BriefcaseBusiness],
                                    ["Tasks To Do", counts.todo, ListTodo],
                                    ["Under Review", counts.review, Clock3],
                                    ["Tasks Remaining", counts.total - counts.completed, TrendingUp]
                                ].map(([label, value, Icon]) => (
                                    <div key={label} style={{ padding: "17px", background: "#f8faff", border: "1px solid #edf1f7", borderRadius: "11px" }}>
                                        <Icon size={19} color="#477be8" />
                                        <h3 style={{ margin: "13px 0 5px", fontSize: "23px", color: "#263750" }}>
                                            {value}
                                        </h3>
                                        <span style={{ fontSize: "12px", color: "#718096" }}>{label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            // SETTINGS PAGE
            case "Settings":
                return (
                    <div className="page-content">
                        <div className="welcome-row">
                            <div>
                                <h1>Settings</h1>
                                <p>Manage your account and workspace information.</p>
                            </div>
                        </div>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                                gap: "22px",
                                marginTop: "27px"
                            }}
                        >
                            <div className="panel" style={{ padding: "25px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
                                    <div style={{ width: "43px", height: "43px", borderRadius: "11px", background: "#eaf2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <UserRound size={21} color="#477be8" />
                                    </div>
                                    <div>
                                        <h2 style={{ margin: "0 0 4px" }}>Account</h2>
                                        <p style={{ margin: 0, color: "#8793a5", fontSize: "12px" }}>Your personal information</p>
                                    </div>
                                </div>

                                <div style={{ display: "flex", alignItems: "center", gap: "13px", padding: "15px", background: "#f8faff", borderRadius: "11px", marginBottom: "20px" }}>
                                    <Avatar initials={userInitials} color="purple" />
                                    <div>
                                        <strong style={{ fontSize: "14px", color: "#263750" }}>{userName}</strong>
                                        <p style={{ margin: "4px 0 0", color: "#8793a5", fontSize: "12px" }}>
                                            {auth.user?.email}
                                        </p>
                                    </div>
                                </div>

                                {[
                                    ["Full Name", userName],
                                    ["Email Address", auth.user?.email || "Not available"],
                                    ["Account Role", auth.user?.role || "User"]
                                ].map(([label, value]) => (
                                    <div key={label} style={{ padding: "13px 0", borderBottom: "1px solid #edf0f5" }}>
                                        <p style={{ margin: "0 0 5px", fontSize: "12px", color: "#8793a5" }}>{label}</p>
                                        <strong style={{ fontSize: "13px", color: "#263750", overflowWrap: "anywhere" }}>{value}</strong>
                                    </div>
                                ))}
                            </div>

                            <div className="panel" style={{ padding: "25px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
                                    <div style={{ width: "43px", height: "43px", borderRadius: "11px", background: "#f3edff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <BriefcaseBusiness size={21} color="#8056c7" />
                                    </div>
                                    <div>
                                        <h2 style={{ margin: "0 0 4px" }}>Workspace</h2>
                                        <p style={{ margin: 0, color: "#8793a5", fontSize: "12px" }}>Your workspace details</p>
                                    </div>
                                </div>

                                <div style={{ padding: "17px", background: "#f8faff", borderRadius: "11px", marginBottom: "20px" }}>
                                    <span style={{ fontSize: "11px", color: "#8793a5", display: "block", marginBottom: "7px" }}>
                                        WORKSPACE NAME
                                    </span>
                                    <strong style={{ fontSize: "15px", color: "#263750" }}>{workspaceName}</strong>
                                </div>

                                {[
                                    ["Workspace Owner", workspaceOwner?.name || userName],
                                    ["Subscription Plan", "Free"],
                                    ["Workspace Members", String(teamMembers.length || 1)],
                                    ["Workspace Status", "Active"]
                                ].map(([label, value]) => (
                                    <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "14px 0", borderBottom: "1px solid #edf0f5" }}>
                                        <span style={{ fontSize: "12px", color: "#8793a5" }}>{label}</span>
                                        <strong style={{ fontSize: "12px", color: "#263750", textAlign: "right" }}>{value}</strong>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="panel" style={{ marginTop: "23px", padding: "23px" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "15px", flexWrap: "wrap" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
                                    <div style={{ width: "42px", height: "42px", borderRadius: "11px", background: "#fff0ed", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <LogOut size={20} color="#d34432" />
                                    </div>
                                    <div>
                                        <h3 style={{ margin: "0 0 5px", fontSize: "14px" }}>Sign out</h3>
                                        <p style={{ margin: 0, fontSize: "12px", color: "#8793a5" }}>
                                            Sign out of your TaskFlow account on this device.
                                        </p>
                                    </div>
                                </div>

                                <button className="outline-button" onClick={handleLogout}>
                                    <LogOut size={15} /> Logout
                                </button>
                            </div>
                        </div>
                    </div>
                );

            default:
                return <div className="panel">Page not found.</div>;
        }
    }

    return (
        <div className="app-shell">
            <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
                <div className="brand">
                    <div className="brand-mark">
                        <Command size={21} strokeWidth={2.7} />
                    </div>

                    <span>
                        taskflow<span className="brand-dot">.</span>
                    </span>

                    <button
                        className="mobile-close icon-button"
                        onClick={() => setMobileNav(false)}
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="workspace-container">
                  <button
                    className="workspace-switch"
                    onClick={() => setShowWorkspaceMenu(prev => !prev)}
                    disabled={switchingWorkspace}
                  >
                    <div className="workspace-icon">
                      {getInitials(workspaceName)[0] || "W"}
                    </div>

                    <div className="workspace-copy">
                      <strong>{workspaceName}</strong>
                      <span>Free plan</span>
                    </div>

                    <ChevronDown
                      size={16}
                        className="muted"
                    />
                  </button>

                  {showWorkspaceMenu && (
                    <div className="workspace-dropdown">

                      <div className="workspace-dropdown-heading">
                        Your workspaces
                      </div>

                      {workspaceLoading ? (
                        <div className="workspace-dropdown-empty">
                          Loading workspaces...
                        </div>
                      ) : (
                        workspaces.map(workspace => (
                          <button
                            key={workspace.id}
                            className={`workspace-option ${
                              workspace.isActive ? "selected" : ""
                            }`}
                            onClick={() => {
                              if (!workspace.isActive) {
                                handleSwitchWorkspace(workspace.id);
                              } else {
                                setShowWorkspaceMenu(false);
                              }
                            }}
                            disabled={switchingWorkspace}
                          >
                            <div className="workspace-option-icon">
                              {getInitials(workspace.name)[0] || "W"}
                            </div>

                            <div className="workspace-option-copy">
                              <strong>{workspace.name}</strong>
                              <span>
                                  {workspace.role}
                              </span>
                            </div>

                            {workspace.isActive && (
                              <span className="workspace-active-check">
                                  ✓
                              </span>
                            )}
                          </button>
                        ))
                      )}

                      <div className="workspace-dropdown-divider" />

                      <button
                        className="workspace-create-option"
                        onClick={handleCreateWorkspace}
                        disabled={workspaceLoading || switchingWorkspace}
                      >
                        <Plus size={16} />
                        Create new workspace
                      </button>

                    </div>
                  )}
              </div>

                {nav.map(group => (
                    <div className="nav-group" key={group.label}>
                        <div className="nav-label">{group.label}</div>

                        {group.items.map(([label, Icon]) => (
                            <button
                                key={label}
                                onClick={() => {
                                    setActive(label);
                                    setMobileNav(false);
                                }}
                                className={`nav-item ${active === label ? "active" : ""}`}
                            >
                                <Icon size={18} />
                                <span>{label}</span>

                                {label === "My Tasks" && (
                                    <span className="nav-count">{tasks.length}</span>
                                )}
                            </button>
                        ))}
                    </div>
                ))}

                <div className="sidebar-bottom">
                    <div className="upgrade-card">
                        <div className="upgrade-icon">
                            <Sparkles size={16} />
                        </div>

                        <strong>Make more happen</strong>
                        <p>Unlock advanced insights and unlimited projects.</p>

                        <button
                            onClick={() =>
                                notify("Plans and billing will be available in a future release")
                            }
                        >
                            Explore plans <ArrowUpRight size={14} />
                        </button>
                    </div>

                    <button
                        className={`nav-item ${active === "Settings" ? "active" : ""}`}
                        onClick={() => setActive("Settings")}
                    >
                        <Settings size={18} />
                        <span>Settings</span>
                    </button>

                    <div className="profile-row">
                        <Avatar initials={userInitials} color="purple" />

                        <div className="profile-copy">
                            <strong>{userName}</strong>
                            <span>{auth.user?.role || "User"}</span>
                        </div>

                        <button
                            className="icon-button"
                            title="Logout"
                            onClick={handleLogout}
                        >
                            <LogOut size={17} />
                        </button>
                    </div>
                </div>
            </aside>

            <main className="main-area">
                <header className="topbar">
                    <button
                        className="mobile-menu icon-button"
                        onClick={() => setMobileNav(true)}
                    >
                        <Menu size={21} />
                    </button>

                    <div className="breadcrumbs">
                        <span>Workspace</span>
                        <span className="slash">/</span>
                        <strong>{active}</strong>
                    </div>

                    <div className="top-actions">
                        <label className="search-box">
                            <Search size={16} />
                            <input
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                placeholder="Search tasks or projects..."
                            />
                        </label>

                        <button
                            className="icon-button notification"
                            onClick={() => notify("You're all caught up")}
                        >
                            <Bell size={19} />
                            <i />
                        </button>

                        <Avatar initials={userInitials} color="purple" />
                    </div>
                </header>

                <div className="content">
                    {renderPage()}

                    <footer className="footer">
                        <span>© 2026 TaskFlow by SINC</span>
                        <span>Made for teams that move forward.</span>
                    </footer>
                </div>
            </main>

            {/* CREATE TASK MODAL */}
            {showModal && (
                <TaskModal
                    onClose={() => setShowModal(false)}
                    onSave={addTask}
                    currentUser={userName}
                />
            )}

            {/* INVITE TEAM MEMBER MODAL */}
            {showInviteModal && (
                <div
                    className="modal-backdrop"
                    onMouseDown={e => {
                        if (e.target === e.currentTarget && !inviting) {
                            setShowInviteModal(false);
                        }
                    }}
                >
                    <div className="modal">
                        <div className="modal-heading">
                            <div>
                                <h2>
                                    {inviteLink
                                        ? "Invitation Created!"
                                        : "Invite a team member"}
                                </h2>

                                <p>
                                    {inviteLink
                                        ? "Share this link with the invited person."
                                        : "Invite someone to collaborate in your workspace."}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="icon-button"
                                onClick={() => {
                                    if (!inviting) setShowInviteModal(false);
                                }}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {inviteLink ? (
                            <>
                                <div
                                    style={{
                                        padding: "16px",
                                        background: "#e8f8ef",
                                        borderRadius: "10px",
                                        marginBottom: "20px"
                                    }}
                                >
                                    <strong style={{ color: "#168653", fontSize: "14px" }}>
                                        <CircleCheck
                                            size={16}
                                            style={{
                                                verticalAlign: "middle",
                                                marginRight: "7px"
                                            }}
                                        />
                                        Invitation created successfully
                                    </strong>

                                    <p style={{
                                        color: "#527564",
                                        fontSize: "12px",
                                        marginBottom: 0
                                    }}>
                                        The invitation is valid for 7 days.
                                    </p>
                                </div>

                                <label className="field">
                                    Invitation Link
                                    <input
                                        readOnly
                                        value={inviteLink}
                                        onFocus={e => e.target.select()}
                                    />
                                </label>

                                <p style={{
                                    color: "#8793a5",
                                    fontSize: "12px",
                                    lineHeight: 1.6
                                }}>
                                    Share this link with the invited person.
                                    They must register using the email address
                                    you invited.
                                </p>

                                <div className="modal-actions">
                                    <button
                                        type="button"
                                        className="outline-button"
                                        onClick={() => {
                                            setInviteLink("");
                                            setLinkCopied(false);
                                        }}
                                    >
                                        Invite Another
                                    </button>

                                    <button
                                        type="button"
                                        className="primary-button"
                                        onClick={async () => {
                                            try {
                                                await navigator.clipboard.writeText(inviteLink);
                                                setLinkCopied(true);
                                                notify("Invitation link copied!");
                                            } catch {
                                                notify(
                                                    "Unable to copy. Please copy the link manually."
                                                );
                                            }
                                        }}
                                    >
                                        <Mail size={16} />
                                        {linkCopied
                                            ? "Copied!"
                                            : "Copy Invitation Link"}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <form onSubmit={sendInvitation}>
                                <label className="field">
                                    Email Address
                                    <input
                                        type="email"
                                        autoFocus
                                        required
                                        placeholder="Enter email address"
                                        value={inviteEmail}
                                        onChange={e => setInviteEmail(e.target.value)}
                                    />
                                </label>

                                <label className="field">
                                    Workspace Role
                                    <select
                                        value={inviteRole}
                                        onChange={e => setInviteRole(e.target.value)}
                                    >
                                        <option value="member">Member</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </label>

                                <p style={{
                                    color: "#8793a5",
                                    fontSize: "12px",
                                    lineHeight: 1.6,
                                    margin: "5px 0 18px"
                                }}>
                                    This creates a pending invitation. You can
                                    share the generated invitation link with
                                    the invited person.
                                </p>

                                <div className="modal-actions">
                                    <button
                                        type="button"
                                        className="outline-button"
                                        disabled={inviting}
                                        onClick={() => setShowInviteModal(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="primary-button"
                                        disabled={inviting || !inviteEmail.trim()}
                                    >
                                        <Plus size={16} />
                                        {inviting ? "Creating..." : "Create Invitation"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {toast && (
                <div className="toast">
                    <CircleCheck size={17} />
                    {toast}
                </div>
            )}
        </div>
    );
}

function TaskModal({ onClose, onSave, currentUser }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [project, setProject] = useState("General");
    const [priority, setPriority] = useState("Medium");
    const [dueDate, setDueDate] = useState("");
    const [status, setStatus] = useState("To Do");
    const [saving, setSaving] = useState(false);

    async function submit(e) {
        e.preventDefault();

        if (!title.trim() || saving) return;

        setSaving(true);

        await onSave({
            title: title.trim(),
            description,
            project: project.trim() || "General",
            priority,
            dueDate,
            status
        });

        setSaving(false);
    }

    return (
        <div
            className="modal-backdrop"
            onMouseDown={e => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <form className="modal" onSubmit={submit}>
                <div className="modal-heading">
                    <div>
                        <h2>Create a task</h2>
                        <p>Add a task to your workspace.</p>
                    </div>

                    <button
                        type="button"
                        className="icon-button"
                        onClick={onClose}
                    >
                        <X size={19} />
                    </button>
                </div>

                <label className="field">
                    Task title
                    <input
                        autoFocus
                        required
                        placeholder="e.g. Prepare project presentation"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                    />
                </label>

                <label className="field">
                    Description
                    <input
                        placeholder="Add a short description (optional)"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                    />
                </label>

                <label className="field">
                    Project
                    <input
                        placeholder="e.g. Website Revamp"
                        value={project}
                        onChange={e => setProject(e.target.value)}
                    />
                </label>

                <div className="field-row">
                    <label className="field">
                        Assignee
                        <input value={currentUser} disabled />
                    </label>

                    <label className="field">
                        Priority
                        <select
                            value={priority}
                            onChange={e => setPriority(e.target.value)}
                        >
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                            <option>Urgent</option>
                        </select>
                    </label>
                </div>

                <div className="field-row">
                    <label className="field">
                        Due date
                        <input
                            type="date"
                            value={dueDate}
                            onChange={e => setDueDate(e.target.value)}
                        />
                    </label>

                    <label className="field">
                        Status
                        <select
                            value={status}
                            onChange={e => setStatus(e.target.value)}
                        >
                            <option>To Do</option>
                            <option>In Progress</option>
                            <option>Under Review</option>
                            <option>Completed</option>
                        </select>
                    </label>
                </div>

                <div className="modal-actions">
                    <button
                        type="button"
                        className="outline-button"
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button
                        className="primary-button"
                        type="submit"
                        disabled={saving}
                    >
                        <Plus size={16} />
                        {saving ? "Creating..." : "Create task"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default App;
