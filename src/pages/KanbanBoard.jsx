
import React from "react";

const columns = [
    "To Do",
    "In Progress",
    "Under Review",
    "Completed",
];

const priorityStyles = {
    Low: {
        background: "#eef2f7",
        color: "#526174",
        border: "#dce3ec",
    },
    Medium: {
        background: "#fff7e6",
        color: "#a66a00",
        border: "#f5dfae",
    },
    High: {
        background: "#fff0ed",
        color: "#d34432",
        border: "#ffc9bf",
    },
    Urgent: {
        background: "#ffe5e5",
        color: "#b42318",
        border: "#ffaaaa",
    },
};

export default function KanbanBoard({
    tasks = [],
    onMoveTask,
    onAddTask,
}) {
    const handleDragStart = (event, taskId) => {
        event.dataTransfer.setData("taskId", taskId);
    };

    const handleDrop = (event, status) => {
        event.preventDefault();

        const taskId = event.dataTransfer.getData("taskId");

        if (taskId) {
            onMoveTask(taskId, status);
        }
    };

    return (
        <div className="page-content">
            <div className="welcome-row">
                <div>
                    <h1>Kanban Board</h1>
                    <p>Visualize your workflow and track task progress.</p>
                </div>

                <button className="primary-button" onClick={onAddTask}>
                    + Create Task
                </button>
            </div>

            <div className="kanban-board">
                {columns.map((column) => {
                    const columnTasks = tasks.filter(
                        (task) => task.status === column
                    );

                    return (
                        <div
                            className="kanban-column"
                            key={column}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) => handleDrop(event, column)}
                        >
                            {/* Column Header */}
                            <div
                                className="kanban-column-header"
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "14px 16px",
                                    marginBottom: "14px",
                                    borderRadius: "10px",
                                    background: "#f1f5fb",
                                    boxSizing: "border-box",
                                }}
                            >
                                <h3
                                    style={{
                                        margin: 0,
                                        fontSize: "15px",
                                        fontWeight: 700,
                                        color: "#1c2940",
                                    }}
                                >
                                    {column}
                                </h3>

                                <span
                                    style={{
                                        minWidth: "28px",
                                        height: "28px",
                                        padding: "0 8px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        borderRadius: "8px",
                                        background: "#ffffff",
                                        border: "1px solid #dce5f1",
                                        color: "#315b9a",
                                        fontSize: "13px",
                                        fontWeight: 700,
                                        boxSizing: "border-box",
                                    }}
                                >
                                    {columnTasks.length}
                                </span>
                            </div>

                            {/* Task Cards */}
                            <div className="kanban-column-content">
                                {columnTasks.length === 0 ? (
                                    <p className="empty">No tasks here</p>
                                ) : (
                                    columnTasks.map((task) => {
                                        const priority =
                                            priorityStyles[task.priority] ||
                                            priorityStyles.Medium;

                                        return (
                                            <div
                                                className="kanban-task-card"
                                                key={task.id}
                                                draggable
                                                onDragStart={(event) =>
                                                    handleDragStart(event, task.id)
                                                }
                                                style={{
                                                    background: "#ffffff",
                                                    border: "1px solid #e5eaf2",
                                                    borderRadius: "12px",
                                                    padding: "18px",
                                                    marginBottom: "16px",
                                                    cursor: "grab",
                                                    boxShadow:
                                                        "0 2px 8px rgba(20, 40, 80, 0.05)",
                                                    transition:
                                                        "transform 0.2s ease, box-shadow 0.2s ease",
                                                }}
                                            >
                                                {/* Priority */}
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        marginBottom: "16px",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            padding: "7px 13px",
                                                            minWidth: "76px",
                                                            borderRadius: "7px",
                                                            fontSize: "13px",
                                                            fontWeight: 750,
                                                            letterSpacing: "0.2px",
                                                            background:
                                                                priority.background,
                                                            color: priority.color,
                                                            border: `1px solid ${priority.border}`,
                                                            boxSizing: "border-box",
                                                        }}
                                                    >
                                                        {task.priority}
                                                    </span>
                                                </div>

                                                {/* Task Title */}
                                                <h4
                                                    style={{
                                                        fontSize: "15px",
                                                        fontWeight: 700,
                                                        color: "#1c2940",
                                                        lineHeight: 1.5,
                                                        margin: "0 0 8px",
                                                    }}
                                                >
                                                    {task.title}
                                                </h4>

                                                {/* Project */}
                                                <p
                                                    style={{
                                                        fontSize: "13px",
                                                        color: "#718096",
                                                        margin: "0 0 15px",
                                                    }}
                                                >
                                                    {task.project}
                                                </p>

                                                {/* Due Date */}
                                                {task.dueDate && (
                                                    <div
                                                        style={{
                                                            fontSize: "12px",
                                                            color: "#64748b",
                                                            marginBottom: "15px",
                                                        }}
                                                    >
                                                        Due:{" "}
                                                        {new Date(
                                                            task.dueDate
                                                        ).toLocaleDateString()}
                                                    </div>
                                                )}

                                                {/* Assignee */}
                                                <div
                                                    className="kanban-task-footer"
                                                    style={{
                                                        borderTop:
                                                            "1px solid #edf0f5",
                                                        paddingTop: "13px",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent:
                                                            "space-between",
                                                        fontSize: "12px",
                                                        color: "#64748b",
                                                    }}
                                                >
                                                    <span>
                                                        {task.assignee ||
                                                            "Unassigned"}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
