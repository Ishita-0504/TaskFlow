# TaskFlow

### Plan smarter. Work better. Achieve more.

TaskFlow is a multi-tenant SaaS task management platform designed to help individuals and teams organize their work, collaborate through shared workspaces, and manage tasks efficiently.

It provides a centralized environment for task tracking, team collaboration, and workspace management.

---

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing and secure credential handling.

### Workspace Management
- Create multiple workspaces under one account.
- Switch between workspaces without logging out.
- Workspace-specific membership and roles.
- Isolated task and team data across workspaces.

### Team Collaboration
- Invite members through shareable invitation links.
- Accept workspace invitations.
- Manage workspace memberships.
- Support for owner, admin, and member roles.

### Task Management
- Create, update, and delete tasks.
- Assign tasks to workspace members.
- Set task priorities and deadlines.
- Track task progress through different statuses.
- Kanban board for visual task management.

### Dashboard
- Task overview and progress tracking.
- Search and task organization.
- Priority and deadline visibility.

---

## Tech Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- React Router
- Lucide React

**Backend**
- Node.js
- Express.js
- REST API
- JSON Web Tokens (JWT)
- bcryptjs

**Database**
- MongoDB Atlas
- Mongoose

**Development Tools**
- Visual Studio Code
- Git
- GitHub
- npm

---

## Architecture

TaskFlow follows a client-server architecture.

```text
             TASKFLOW
                 |
       ---------------------
       |                   |
    Frontend             Backend
    React + Vite       Node + Express
       |                   |
       |               REST APIs
       |                   |
       ---------------------
                 |
             MongoDB
             Atlas
