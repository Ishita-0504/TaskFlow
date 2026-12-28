# TaskFlow

### Plan smarter. Work better. Achieve more.

TaskFlow is a multi-tenant SaaS task management platform designed to help individuals and teams organize their work, collaborate through shared workspaces, and manage tasks efficiently.

It provides a centralized environment for task tracking, team collaboration, and workspace management, allowing users to manage multiple workspaces under a single account.

---

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing and secure credential handling.
- Protected API routes.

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

TaskFlow follows a client-server architecture in which the frontend communicates with the backend through REST APIs, while the backend handles application logic, authentication, and database operations.

```text
                 TASKFLOW
                    |
             React + Vite
                Frontend
                    |
               REST APIs
                    |
             Node + Express
                Backend
                    |
               Mongoose
                    |
              MongoDB Atlas
```

---

## Project Structure

```text
TaskFlow/
│
├── src/
│   ├── pages/
│   ├── App.jsx
│   ├── Auth.jsx
│   ├── main.jsx
│   └── styles.css
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── index.html
├── package.json
├── .gitignore
└── README.md
```

---

## Getting Started

Follow these steps to run TaskFlow locally.

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Ishita-0504/TaskFlow.git
```

Navigate into the project:

```bash
cd TaskFlow
```

### 2. Set Up the Frontend

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will typically run at:

`http://localhost:5173`

### 3. Set Up the Backend

Open another terminal and navigate to the server directory:

```bash
cd server
```

Install backend dependencies:

```bash
npm install
```

Create a `.env` file inside the `server` directory and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_random_secret
```

Replace the placeholder values with your own credentials. Never commit your actual `.env` file to GitHub.

Start the backend:

```bash
npm run dev
```

The backend will typically run at:

`http://localhost:5000`

---

## Multi-Tenant Workspace Design

TaskFlow uses a multi-tenant workspace architecture.

Each user can create multiple workspaces and participate in other workspaces through invitations.

Every workspace maintains its own:
- Members and membership roles.
- Tasks and assignments.
- Workspace-specific data.

Workspace membership determines what users can access within a particular workspace.

This architecture enables multiple teams to use the same application while keeping their workspace data logically isolated.

---

## Project Status

**Current Stage: Working MVP**

The core application functionality has been implemented, including authentication, workspace management, team invitations, task management, and workspace-level data isolation.

Further development will focus on production deployment, additional SaaS capabilities, and improvements to security and scalability.

---

## Future Scope

Potential enhancements include:

- Subscription plans and payment integration.
- Automated email
