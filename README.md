# Multi-User Task Management App

A full-stack task management application with user authentication, role-based permissions, and drag-and-drop functionality.

## Features

- **Multi-user support** with authentication
- **Role-based access** (User/Admin)
- **Task management** (Create, Read, Update, Delete)
- **Drag-and-drop sorting** for task reordering
- **Completion status** with collapsible completed tasks section
- **Admin features** including creator visibility and bulk delete
- **Responsive design** for desktop and mobile

## Tech Stack

- **Frontend**: React with TypeScript, React Beautiful DnD
- **Backend**: Node.js with Express, TypeScript
- **Database**: JSON file storage (easily replaceable with real DB)
- **Authentication**: JWT tokens
- **Styling**: CSS Modules

## Project Structure

```
task-app/
├── client/          # React frontend
├── server/          # Express backend
├── package.json     # Root package.json for scripts
└── README.md
```

## Quick Start

1. Install all dependencies:
   ```bash
   npm run install-all
   ```

2. Start development servers:
   ```bash
   npm run dev
   ```

3. Open http://localhost:3000 in your browser

## Default Users

- Admin: admin@example.com / admin123
- User: user@example.com / user123

## API Endpoints

- `POST /api/auth/login` - User login
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `DELETE /api/tasks/completed` - Delete all completed tasks (Admin only)
- `PUT /api/tasks/reorder` - Reorder tasks

## Development

- Frontend runs on port 3000
- Backend runs on port 5000
- Hot reload enabled for both frontend and backend
