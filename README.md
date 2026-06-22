# Kanban Task API

REST API for Kanban-style task management. Users create boards with columns (To Do, In Progress, Done) and manage tasks with priorities. Tasks can be filtered, paginated, and moved between columns.

## Stack

- Node.js
- Express
- MongoDB
- Mongoose

## Prerequisites

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

## Setup

```bash
npm install
# Create a .env file with PORT and MONGODB_URI (see below)
npm run dev
```

Create `.env` in the project root:

```
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/kanban_tasks
```

Server runs at `http://localhost:3000`.

## API Overview

### Health

| Method | Endpoint    | Description   |
|--------|-------------|---------------|
| GET    | `/health`   | Server status |

### Boards

| Method | Endpoint              | Description                          |
|--------|-----------------------|--------------------------------------|
| GET    | `/api/boards`         | List all boards                      |
| POST   | `/api/boards`         | Create board (with default columns)  |
| GET    | `/api/boards/:id`     | Get board with columns and tasks     |
| PATCH  | `/api/boards/:id`     | Update board name                    |
| DELETE | `/api/boards/:id`     | Delete board and related data        |

### Columns (nested under board)

| Method | Endpoint                                      | Description        |
|--------|-----------------------------------------------|--------------------|
| POST   | `/api/boards/:boardId/columns`                | Add column         |
| PATCH  | `/api/boards/:boardId/columns/:columnId`      | Rename / reorder   |
| PATCH  | `/api/boards/:boardId/columns/reorder`        | Reorder all columns|
| DELETE | `/api/boards/:boardId/columns/:columnId`    | Delete column      |

### Tasks

| Method | Endpoint                                              | Description              |
|--------|-------------------------------------------------------|--------------------------|
| GET    | `/api/tasks`                                          | List tasks (see filters) |
| GET    | `/api/tasks/:id`                                      | Get one task             |
| POST   | `/api/boards/:boardId/columns/:columnId/tasks`        | Create task              |
| PATCH  | `/api/tasks/:id`                                      | Update task              |
| PATCH  | `/api/tasks/:id/move`                                 | Move task to column      |
| DELETE | `/api/tasks/:id`                                      | Delete task              |

**Task list query params:** `title`, `priority` (`low` | `medium` | `high`), `boardId`, `columnId`, `page`, `limit`

## Example requests

**Create a board**

```bash
curl -X POST http://localhost:3000/api/boards \
  -H "Content-Type: application/json" \
  -d "{\"name\": \"School Projects\"}"
```

**Create a task** (use `boardId` and `columnId` from the board response)

```bash
curl -X POST http://localhost:3000/api/boards/BOARD_ID/columns/COLUMN_ID/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\": \"Finish homework\", \"description\": \"Kanban API\", \"priority\": \"high\"}"
```

**Search tasks by title with pagination**

```bash
curl "http://localhost:3000/api/tasks?title=homework&page=1&limit=10"
```

**Move task to another column**

```bash
curl -X PATCH http://localhost:3000/api/tasks/TASK_ID/move \
  -H "Content-Type: application/json" \
  -d "{\"columnId\": \"NEW_COLUMN_ID\"}"
```

## Project structure

```
src/
  config/db.js
  controllers/
  middleware/
  models/
  routes/
  app.js
  index.js
```
