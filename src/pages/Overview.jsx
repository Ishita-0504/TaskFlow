
import React from "react";
import {
    ListTodo,
    Clock3,
    CheckCircle2,
    AlertCircle,
    CalendarDays,
    FolderKanban
} from "lucide-react";

export default function Overview({
    tasks = [],
    user,
    onDelete,
    onAddTask,
}) {
    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const inProgress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const overdue = tasks.filter(task => {
        if (!task.dueDate || task.status === "Completed") return false;
        return new Date(task.dueDate) < new Date(new Date().toDateString());
    }).length;

    const upcoming = [...tasks]
        .filter(task => task.dueDate && task.status !== "Completed")
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);

    const recentTasks = [...tasks]
        .sort((a, b) => {
            const dateA = new Date(a.updatedAt || a.createdAt || 0);
            const dateB = new Date(b.updatedAt || b.createdAt || 0);
            return dateB - dateA;
        })
        .slice(0, 5);

    const formatDate = date => {
        if (!date) return "No deadline";
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getPriority = priority =>
        (priority || "Medium").toLowerCase();

    const stats = [
        {
            label: "Total Tasks",
            value: tasks.length,
            icon: ListTodo,
            color: "blue",
            note: "Tasks in this workspace"
        },
        {
            label: "In Progress",
            value: inProgress,
            icon: Clock3,
            color: "orange",
            note: "Currently being worked on"
        },
        {
            label: "Completed",
            value: completed,
            icon: CheckCircle2,
            color: "green",
            note: "Successfully completed"
        },
        {
            label: "Overdue",
            value: overdue,
            icon: AlertCircle,
            color: "red",
            note: "Needs your attention"
        }
    ];

    return (
        <div className="page-content overview-page">

            <div className="overview-welcome">
                <div>
                    <span className="overview-eyebrow">
                        WORKSPACE OVERVIEW
                    </span>
                    <h1>Welcome back, {user?.name || "there"}!</h1>
                    <p>
                        Here's what's happening in your workspace today.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={onAddTask}
                >
                    + Create Task
                </button>
            </div>

            {/* Statistics */}
            <div className="overview-stat-grid">
                {stats.map(item => {
                    const Icon = item.icon;

                    return (
                        <div
                            className="overview-stat-card"
                            key={item.label}
                        >
                            <div className="overview-stat-top">
                                <span>{item.label}</span>
                                <div className={`overview-stat-icon ${item.color}`}>
                                    <Icon size={21} />
                                </div>
                            </div>

                            <h2>{item.value}</h2>
                            <p>{item.note}</p>
                        </div>
                    );
                })}
            </div>

            {/* Upcoming Deadlines */}
            <section className="overview-panel">
                <div className="overview-panel-header">
                    <div>
                        <h2>Upcoming Deadlines</h2>
                        <p>Keep track of tasks that need your attention.</p>
                    </div>

                    <div className="overview-heading-icon">
                        <CalendarDays size={21} />
                    </div>
                </div>

                {upcoming.length === 0 ? (
                    <div className="overview-empty">
                        <CalendarDays size={30} />
                        <strong>All caught up!</strong>
                        <p>No upcoming deadlines to display.</p>
                    </div>
                ) : (
                    <div className="overview-deadline-list">
                        {upcoming.map(task => {
                            const isOverdue =
                                new Date(task.dueDate) <
                                new Date(new Date().toDateString());

                            return (
                                <div
                                    className="overview-deadline-row"
                                    key={task.id || task._id}
                                >
                                    <div className="overview-task-leading">
                                        <div className="overview-task-icon">
                                            <FolderKanban size={19} />
                                        </div>

                                        <div className="overview-task-info">
                                            <strong>{task.title}</strong>
                                            <span>{task.project || "General"}</span>
                                        </div>
                                    </div>

                                    <div className="overview-task-trailing">
                                        <span className={`overview-priority ${getPriority(task.priority)}`}>
                                            {task.priority || "Medium"}
                                        </span>

                                        <span className={`overview-date ${isOverdue ? "overdue" : ""}`}>
                                            {formatDate(task.dueDate)}
                                        </span>

                                        {isOverdue && (
                                            <span className="overview-overdue-label">
                                                Overdue
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Recent Tasks */}
            <section className="overview-panel">
                <div className="overview-panel-header">
                    <div>
                        <h2>Recent Tasks</h2>
                        <p>A quick look at your latest workspace tasks.</p>
                    </div>

                    <div className="overview-heading-icon">
                        <ListTodo size={21} />
                    </div>
                </div>

                {recentTasks.length === 0 ? (
                    <div className="overview-empty">
                        <ListTodo size={30} />
                        <strong>No tasks yet</strong>
                        <p>Create your first task to get started.</p>
                    </div>
                ) : (
                    <div className="overview-recent-list">
                        {recentTasks.map(task => (
                            <div
                                className="overview-recent-row"
                                key={task.id || task._id}
                            >
                                <div className="overview-task-leading">
                                    <div className="overview-task-icon">
                                        <ListTodo size={19} />
                                    </div>

                                    <div className="overview-task-info">
                                        <strong>{task.title}</strong>
                                        <span>{task.project || "General"}</span>
                                    </div>
                                </div>

                                <div className="overview-task-trailing">
                                    <span className={`overview-priority ${getPriority(task.priority)}`}>
                                        {task.priority || "Medium"}
                                    </span>

                                    <span className={`overview-status ${(task.status || "To Do").toLowerCase().replaceAll(" ", "-")}`}>
                                        {task.status || "To Do"}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

        </div>
    );
}
s