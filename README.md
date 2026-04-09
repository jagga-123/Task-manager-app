# Task Manager App

A small full-stack task manager built with React on the frontend and Node.js + Express on the backend. Tasks are stored in memory on the server, and the frontend also keeps a local copy in `localStorage` for simple persistence after refresh.

## Folder Structure

```text
task-manager-app/
├── backend/
│   ├── package.json
│   ├── Dockerfile
│   ├── test/
│   │   └── run-tests.js
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── controllers/
│       │   └── taskController.js
│       ├── middleware/
│       │   ├── errorHandler.js
│       │   └── notFound.js
│       ├── routes/
│       │   └── taskRoutes.js
│       ├── store/
│       │   └── taskStore.js
│       └── utils/
│           └── AppError.js
├── frontend/
│   ├── package.json
│   ├── Dockerfile
│   ├── server.js
│   ├── index.html
│   └── src/
│       ├── plain-main.js
│       └── styles.css
└── README.md
```

## Features

- View all tasks
- Add a new task
- Mark a task as completed
- Edit a task title
- Delete a task
- Filter tasks by all, active, or completed
- Loading and error states

## Backend Setup

```bash
cd backend
npm install
npm start
```

The app runs on `http://localhost:5000` by default, or the next free port if 5000 is busy.
This single backend server also serves the frontend UI.

## Run the App

From the repository root:

```bash
npm run dev
```

This starts the same single backend server that also serves the frontend UI.

## Run Tests

From the repository root:

```bash
npm test
```

Or directly inside the backend folder:

```bash
cd backend
npm test
```

The backend test script starts the API on a temporary port and checks the main task flows.

## API Endpoints

- `GET /tasks` - return all tasks
- `POST /tasks` - create a task
- `PATCH /tasks/:id` - update a task
- `DELETE /tasks/:id` - delete a task

## Notes

- Task titles must not be empty.
- `PATCH /tasks/:id` accepts either `completed` or `title`, so it can mark a task complete or edit the title.
- The backend uses in-memory storage, so tasks reset when the server restarts.
- The frontend is served by the backend, so the app has a single live URL.
- The frontend persists the last loaded task list in `localStorage` and restores it on refresh when the backend has no saved tasks.

## Assumptions and Trade-offs

- I kept the implementation intentionally small and avoided adding a database, authentication, or complex state management.
- I used a plain Node test script instead of a third-party test framework to keep the assignment lightweight.
