# Task Manager App

Task Manager App is a full-stack task board built with React, Node.js, Express, and MongoDB.

## Features

- Create new tasks
- Mark tasks as completed or active
- Edit existing tasks inline
- Delete tasks
- Search tasks by title
- Filter by all, active, and completed
- Persist data in MongoDB

## Project Structure

- `src/` - React UI
- `server/` - Express API and MongoDB models
- `vite.config.js` - Vite dev server proxy

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root:

```bash
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/task_manager_app
```

3. Start the development servers:

```bash
npm run dev
```

The frontend runs on Vite and the API runs on port `5000`.

## Production

Build the client:

```bash
npm run build
```

Then start the API server:

```bash
npm start
```

If the `dist` folder exists, the server also serves the React app.

## API Endpoints

- `GET /api/health`
- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
