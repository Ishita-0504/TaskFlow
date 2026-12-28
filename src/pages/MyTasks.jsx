
import React, { useMemo, useState } from "react";

export default function MyTasks({
    tasks = [],
    user,
    onDelete,
    onAddTask,
    onMoveTask
}) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");

    const myTasks = useMemo(() => {
        return tasks.filter((task) => {
            const belongsToMe =
                task.assigneeId === user?.id ||
                task.createdById === user?.id;

            const matchesSearch =
                task.title.toLowerCase().includes(search.toLowerCase()) ||
                task.project.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "All" || task.status === statusFilter;

            const matchesPriority =
                priorityFilter === "All" || task.priority === priorityFilter;

            return belongsToMe && matchesSearch && matchesStatus && matchesPriority;
        });
    }, [tasks, user, search, statusFilter, priorityFilter]);

    return (
        <div className="page-content">
            <div className="welcome-row">
                <div>
                    <h1>My Tasks</h1>
                    <p>Manage and track the tasks you're responsible for.</p>
                </div>

                <button className="primary-button" onClick={onAddTask}>
                    + Create Task
                </button>
            </div>

            {/* Search and filters */}
            <div
                className="task-controls"
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "14px",
                    marginTop: "26px",
                    marginBottom: "28px",
                    alignItems: "center"
                }}
            >
                <input
                    type="text"
                    placeholder="Search my tasks..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        minWidth: "200px",
                        flex: "1",
                        padding: "11px 14px",
                        borderRadius: "9px"
                    }}
                />

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{ padding: "11px 14px", borderRadius: "9px" }}
                >
                    <option value="All">All Statuses</option>
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Completed">Completed</option>
                </select>

                <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    style={{ padding: "11px 14px", borderRadius: "9px" }}
                >
                    <option value="All">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                </select>
            </div>

            {/* Task list */}
            <div className="panel" style={{ marginTop: "8px" }}>
                <div className="panel-header" style={{ marginBottom: "18px" }}>
                    <div>
                        <h2>My Task List</h2>
                        <p>{myTasks.length} tasks found</p>
                    </div>
                </div>

                {myTasks.length === 0 ? (
                    <p className="empty" style={{ padding: "30px 12px" }}>
                        No tasks match your filters.
                    </p>
                ) : (
                    <div className="my-task-list">
                        {myTasks.map((task, index) => (
                            <div
                                className="my-task-item"
                                key={task.id}
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    flexWrap: "wrap",
                                    gap: "18px",
                                    padding: "20px 4px",
                                    borderBottom:
                                        index !== myTasks.length - 1
                                            ? "1px solid #edf0f5"
                                            : "none"
                                }}
                            >
                                <div
                                    className="my-task-details"
                                    style={{ flex: "1", minWidth: "180px" }}
                                >
                                    <strong style={{ fontSize: "15px" }}>
                                        {task.title}
                                    </strong>

                                    <p style={{ margin: "8px 0", color: "#778096" }}>
                                        {task.project} · {task.priority} Priority
                                    </p>

                                    {task.dueDate && (
                                        <small style={{ color: "#9299a8" }}>
                                            Due: {new Date(task.dueDate).toLocaleDateString()}
                                        </small>
                                    )}
                                </div>

                                <div
                                    className="my-task-actions"
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        flexWrap: "wrap",
                                        gap: "12px"
                                    }}
                                >
                                    <select
                                        value={task.status}
                                        onChange={(e) =>
                                            onMoveTask(task.id, e.target.value)
                                        }
                                        style={{
                                            padding: "9px 12px",
                                            borderRadius: "8px"
                                        }}
                                    >
                                        <option value="To Do">To Do</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Under Review">Under Review</option>
                                        <option value="Completed">Completed</option>
                                    </select>

                                    <button
                                        className="outline-button"
                                        onClick={() => onDelete(task.id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
