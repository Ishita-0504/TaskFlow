
import React, { useMemo } from "react";

export default function Projects({ tasks = [], onAddTask }) {
    const projects = useMemo(() => {
        const grouped = {};

        tasks.forEach((task) => {
            const name = task.project || "General";

            if (!grouped[name]) {
                grouped[name] = {
                    name,
                    tasks: [],
                    completed: 0,
                    inProgress: 0
                };
            }

            grouped[name].tasks.push(task);

            if (task.status === "Completed") {
                grouped[name].completed++;
            }

            if (task.status === "In Progress") {
                grouped[name].inProgress++;
            }
        });

        return Object.values(grouped);
    }, [tasks]);

    return (
        <div className="page-content">
            <div className="welcome-row">
                <div>
                    <h1>Projects</h1>
                    <p>Organize and monitor work across your projects.</p>
                </div>

                <button className="primary-button" onClick={onAddTask}>
                    + Add Project Task
                </button>
            </div>

            <div className="stat-grid">
                <div className="stat-card">
                    <span>Total Projects</span>
                    <h2>{projects.length}</h2>
                </div>

                <div className="stat-card">
                    <span>Total Tasks</span>
                    <h2>{tasks.length}</h2>
                </div>

                <div className="stat-card">
                    <span>Completed Tasks</span>
                    <h2>
                        {tasks.filter((task) => task.status === "Completed").length}
                    </h2>
                </div>
            </div>

            <div
                className="projects-grid"
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                    gap: "22px",
                    marginTop: "28px"
                }}
            >
                {projects.length === 0 ? (
                    <div className="panel">
                        <p className="empty">
                            No projects yet. Create a task and assign it to a project.
                        </p>
                    </div>
                ) : (
                    projects.map((project) => {
                        const total = project.tasks.length;

                        const progress = total
                            ? Math.round((project.completed / total) * 100)
                            : 0;

                        return (
                            <div
                                className="panel project-card"
                                key={project.name}
                                style={{ padding: "24px" }}
                            >
                                <div
                                    className="project-card-header"
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: "24px"
                                    }}
                                >
                                    <div>
                                        <h2 style={{ marginBottom: "7px" }}>
                                            {project.name}
                                        </h2>
                                        <p style={{ margin: 0, color: "#8991a2" }}>
                                            {total} {total === 1 ? "task" : "tasks"}
                                        </p>
                                    </div>

                                    <span
                                        className="project-icon"
                                        style={{ fontSize: "24px" }}
                                    >
                                        📁
                                    </span>
                                </div>

                                <div
                                    className="project-progress"
                                    style={{ marginBottom: "24px" }}
                                >
                                    <div
                                        className="project-progress-label"
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            marginBottom: "10px"
                                        }}
                                    >
                                        <span>Completion</span>
                                        <strong>{progress}%</strong>
                                    </div>

                                    <div className="progress-track">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                </div>

                                <div
                                    className="project-card-stats"
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "13px",
                                        padding: "17px 0",
                                        marginBottom: "20px",
                                        borderTop: "1px solid #edf0f5",
                                        borderBottom: "1px solid #edf0f5"
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center"
                                        }}
                                    >
                                        <span style={{ color: "#778096" }}>
                                            Completed
                                        </span>
                                        <strong style={{ color: "#16a36a" }}>
                                            {project.completed}
                                        </strong>
                                    </div>

                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center"
                                        }}
                                    >
                                        <span style={{ color: "#778096" }}>
                                            In Progress
                                        </span>
                                        <strong style={{ color: "#3977d5" }}>
                                            {project.inProgress}
                                        </strong>
                                    </div>

                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center"
                                        }}
                                    >
                                        <span style={{ color: "#778096" }}>
                                            Remaining
                                        </span>
                                        <strong>
                                            {total - project.completed}
                                        </strong>
                                    </div>
                                </div>

                                <div className="project-task-preview">
                                    <strong
                                        style={{
                                            display: "block",
                                            marginBottom: "14px"
                                        }}
                                    >
                                        Project Tasks
                                    </strong>

                                    {project.tasks.map((task, index) => (
                                        <div
                                            key={task.id}
                                            className="project-task-row"
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                flexWrap: "wrap",
                                                gap: "8px",
                                                padding: "12px 0",
                                                borderBottom:
                                                    index !== project.tasks.length - 1
                                                        ? "1px solid #f0f2f6"
                                                        : "none"
                                            }}
                                        >
                                            <span style={{ fontSize: "13px" }}>
                                                {task.title}
                                            </span>

                                            <small
                                                style={{
                                                    color: "#778096",
                                                    whiteSpace: "nowrap"
                                                }}
                                            >
                                                {task.status}
                                            </small>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
