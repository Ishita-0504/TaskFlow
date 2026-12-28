
import React from "react";

export default function Overview({
    tasks = [],
    user,
    onDelete,
    onAddTask,
}) {
    const completed = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    const inProgress = tasks.filter(
        (task) => task.status === "In Progress"
    ).length;

    const overdue = tasks.filter((task) => {
        if (!task.dueDate || task.status === "Completed") return false;
        return new Date(task.dueDate) < new Date(new Date().toDateString());
    }).length;

    const upcoming = [...tasks]
        .filter((task) => task.dueDate && task.status !== "Completed")
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);

    return (
        <div className="page-content">
            <div className="welcome-row">
                <div>
                    <h1>Welcome back, {user?.name || "there"}!</h1>
                    <p>Here's what's happening in your workspace today.</p>
                </div>

                <button className="primary-button" onClick={onAddTask}>
                    + Create Task
                </button>
            </div>

            <div className="stat-grid">
                <div className="stat-card">
                    <span>Total Tasks</span>
                    <h2>{tasks.length}</h2>
                </div>

                <div className="stat-card">
                    <span>In Progress</span>
                    <h2>{inProgress}</h2>
                </div>

                <div className="stat-card">
                    <span>Completed</span>
                    <h2>{completed}</h2>
                </div>

                <div className="stat-card">
                    <span>Overdue</span>
                    <h2>{overdue}</h2>
                </div>
            </div>

            <div className="panel">
                <div className="panel-header">
                    <div>
                        <h2>Upcoming Deadlines</h2>
                        <p>Tasks that need your attention</p>
                    </div>
                </div>

                {upcoming.length === 0 ? (
                    <p className="empty">No upcoming deadlines.</p>
                ) : (
                    <div className="deadline-list">
                        {upcoming.map((task) => (
                            <div className="deadline-item" key={task.id}>
                                <div>
                                    <strong>{task.title}</strong>
                                    <p>{task.project}</p>
                                </div>
                                <span>
                                    {new Date(task.dueDate).toLocaleDateString()}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="panel">
                <div className="panel-header">
                    <div>
                        <h2>Recent Tasks</h2>
                        <p>Your latest workspace activities</p>
                    </div>
                </div>

                {tasks.length === 0 ? (
                    <p className="empty">No tasks created yet.</p>
                ) : (
                    <div className="recent-task-list">
                        {[...tasks].slice(0, 5).map((task) => (
                            <div className="recent-task-item" key={task.id}>
                                <div>
                                    <strong>{task.title}</strong>
                                    <p>{task.project}</p>
                                </div>
                                <span className={`status ${task.status.toLowerCase().replaceAll(" ", "-")}`}>
                                    {task.status}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

