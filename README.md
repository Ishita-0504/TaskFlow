# TaskFlow – Plan Smarter. Work Better. Achieve More.

**TaskFlow** is a multi-tenant SaaS task management platform designed to help individuals and teams organize work, collaborate across multiple workspaces, and manage tasks efficiently through a centralized platform.

It provides workspace-based collaboration, task tracking, team invitations, role-based access control, and an interactive Kanban board.

**Live Application:** https://taskflow-production-chi.vercel.app/

**GitHub Repository:** https://github.com/Ishita-0504/TaskFlow

---

## Screenshots


### 1. Login & Registration
<img width="572" height="445" alt="image" src="https://github.com/user-attachments/assets/697abb70-23c3-4725-bab3-24120dc7696e" />


### 2. Dashboard
<img width="942" height="599" alt="image" src="https://github.com/user-attachments/assets/b0f3e294-b716-4617-8916-000303ab2d28" />


### 3. Task Management
<img width="956" height="599" alt="image" src="https://github.com/user-attachments/assets/0af43784-427f-467c-99f6-11d75e4d1c93" />


### 4. Kanban Board
<img width="947" height="599" alt="image" src="https://github.com/user-attachments/assets/52ab58ed-4052-4e5b-b9bf-8f32b93c84ae" />


### 5. Workspace Management
<img width="947" height="599" alt="image" src="https://github.com/user-attachments/assets/c0b212d5-a7ae-4e54-b09f-983e175d253f" />


### 6. Team Collaboration
<img width="951" height="599" alt="image" src="https://github.com/user-attachments/assets/bfe97d51-e1dd-47fc-a5dd-4d83c008ead9" />


### 7. Invitation Email
<img width="711" height="498" alt="image" src="https://github.com/user-attachments/assets/3fdc250b-9ae3-4b97-8347-28ff1c7c9f5c" />


---

## Key Features

### 1. Authentication & Security
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected API routes.
- Secure user-specific access.

### 2. Multi-Workspace Management
- Create and manage multiple workspaces.
- Switch between workspaces without logging out.
- Workspace-specific tasks and team members.
- Join existing workspaces through invitation links.
- Isolated workspace data.

### 3. Task Management
- Create, update, and delete tasks.
- Assign tasks to workspace members.
- Set task priorities.
- Manage deadlines.
- Track task status and progress.
- View assigned tasks within the workspace.

### 4. Kanban Board
- Visual task organization.
- Status-based task tracking.
- Manage work through different stages.
- Improved visibility of team progress.

### 5. Team Collaboration
- Invite team members through email.
- Generate shareable workspace invitation links.
- Assign workspace roles.
- Accept invitations to join workspaces.
- Manage collaboration within individual workspaces.

### 6. Role-Based Access Control
- Owner, Admin, and Member roles.
- Workspace-specific permissions.
- Authorization checks on protected backend operations.

### 7. Email Notifications
- Automated invitation emails using Brevo.
- Invitation links sent directly to recipients.
- Customized invitation emails with workspace details and assigned roles.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Programming Language | JavaScript |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcryptjs |
| Email Service | Brevo API |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git & GitHub |

---

## System Architecture

TaskFlow follows a client-server architecture.

```text
             USER
               |
               v
       React.js Frontend
          (Vercel)
               |
               v
       Express.js REST API
           (Render)
               |
        +------+------+
        |             |
        v             v
   MongoDB Atlas   Brevo API
   (Database)   (Email Service)
```

The frontend communicates with the backend through REST APIs. The backend handles authentication, workspace operations, task management, authorization, and email notifications.

MongoDB Atlas stores application data, while Brevo handles transactional invitation emails.

---

## Application Workflow

1. A user registers or logs into TaskFlow.
2. The system authenticates the user using JWT.
3. The user creates a workspace or accesses an existing workspace.
4. Tasks are created and managed within the selected workspace.
5. Workspace owners or authorized administrators invite team members.
6. Invitation emails are sent through Brevo.
7. Recipients accept invitations and join the respective workspace.
8. Workspace members collaborate through task assignments and status tracking.

---

## Installation & Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Ishita-0504/TaskFlow.git
cd TaskFlow
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

BREVO_API_KEY=your_brevo_api_key
BREVO_FROM_EMAIL=your_verified_sender_email
```

Start the backend:

```bash
npm start
```

### 3. Set Up the Frontend

Open another terminal:

```bash
cd TaskFlow
npm install
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

**Note:** Never upload `.env` files, API keys, database credentials, or JWT secrets to GitHub.

---

## Deployment

TaskFlow is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Email Service:** Brevo

Live Application:

https://taskflow-production-chi.vercel.app/

---

## Future Enhancements

- Real-time team collaboration.
- Task activity logs and notifications.
- Advanced analytics and productivity reports.
- Calendar-based task visualization.
- File attachments and document sharing.
- Enhanced workspace administration.
- Advanced filtering and search capabilities.

---

## Project Objective

The objective of TaskFlow is to develop a centralized, scalable task management solution that simplifies team coordination, improves task visibility, and enables efficient collaboration across multiple workspaces.

The project demonstrates the practical implementation of full-stack development, REST API integration, database management, authentication, authorization, multi-tenant architecture, and third-party service integration.

---

## Author

**Ishita Das**

B.Tech – Computer Science and Engineering

GitHub: https://github.com/Ishita-0504

---

⭐ If you find TaskFlow interesting, consider giving this repository a star!
