# TaskFlow frontend starter

A React + Vite frontend prototype for the TaskFlow team collaboration SaaS.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Included in this first frontend milestone
- Responsive blue/white SaaS dashboard
- Sidebar navigation states
- Task search
- Priority filter
- Task creation modal
- Sample task table
- Kanban board with drag-and-drop status changes
- Basic dashboard statistics

## Important
This is a frontend prototype using local in-memory sample data. Tasks reset when the page reloads. Authentication, API integration, MongoDB persistence, workspace isolation, billing and real notifications are not implemented yet.

## Next milestone
Create the Express API, MongoDB models, authentication middleware and workspace-scoped authorization, then connect the React app to those APIs.
