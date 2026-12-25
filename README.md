# Study Tracker API

A small REST API with a browser UI for tracking study tasks. Built with **Node.js** and **Express**, it stores data in a JSON file and ships with automated tests.

## Features

- Create, list, read, update, and delete study tasks through a REST API
- A lightweight web UI served at `http://localhost:3000/`
- Input validation with consistent JSON error responses
- Health check endpoint at `/health`
- Automated tests with Node's built-in test runner (`node --test`)

## Tech Stack

- Node.js 18+, Express 4
- Storage: JSON file (`data/tasks.json`)
- Tests: `node:test` and `node:assert`, no extra test framework

## Architecture

```
HTTP request
  -> src/app.js            (Express app, JSON parsing, static UI, 404)
  -> src/routes/           (URL -> controller mapping)
  -> src/controllers/      (parse and validate input, build HTTP responses)
  -> src/services/         (business logic and file storage)
  -> data/tasks.json
Errors -> src/middleware/errorHandler.js (one JSON error format)
```

## Key Engineering Decisions

- **Layered structure.** Routes only map URLs, controllers only handle HTTP, and services hold the data logic. This keeps storage replaceable: moving to SQLite would only touch the service layer.
- **Serialized writes.** Each create, update, and delete waits in a single queue before it reads and writes the file. Without this, concurrent requests read the same file and overwrite each other's changes. The test `keeps every task when creates run concurrently` covers this.
- **Validation at the edge.** Controllers reject empty titles, unknown statuses, and non-integer IDs with `400` before any data is touched.
- **Consistent errors.** Every failure returns `{ "error": "..." }`. Unexpected errors are logged and return a generic `500`, so internal details do not leak.
- **Configuration through environment variables.** `PORT` comes from `.env`, and `TASKS_DATA_PATH` lets tests use a temporary file, so the real data is never modified by a test run.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template (optional):
   ```bash
   cp .env.example .env
   ```
3. Run the tests:
   ```bash
   npm test
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open `http://localhost:3000/` for the UI, or call the API directly.

## Run with Docker

```bash
docker build -t study-tracker-api .
docker run -p 3000:3000 -v "$PWD/data:/app/data" study-tracker-api
```

The volume mount keeps `data/tasks.json` on your machine when the container stops. The container runs as a non-root user and includes a health check on `/health`.

## API Endpoints

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/health` | Server status and uptime | 200 | |
| GET | `/api/tasks` | List tasks (optional `status`, `category` filters) | 200 | |
| GET | `/api/tasks/:id` | Get one task | 200 | 400 invalid ID, 404 not found |
| POST | `/api/tasks` | Create a task: `title` (required), `category`, `status` | 201 | 400 invalid input |
| PATCH | `/api/tasks/:id` | Update `title`, `category`, or `status` | 200 | 400 invalid input, 404 not found |
| DELETE | `/api/tasks/:id` | Delete a task | 204 | 400 invalid ID, 404 not found |

`status` must be one of `todo`, `in-progress`, or `done`. If `category` is missing or empty, it defaults to `General`.

Example:

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Read Express docs","category":"Study"}'
```

## Limitations and Next Steps

- **Storage.** A JSON file is simple and easy to inspect, but every write rewrites the whole file and writes are serialized in one process. This works for a single user on one machine. It does not work across multiple server instances.
- **Planned: SQLite.** The service layer is the only code that touches storage, so SQLite can replace it without changing routes or controllers. It would add transactions, indexed queries, and safe concurrent access without a queue. I have not built it yet because the current scope is small enough that a file is easier to read and reason about.
- **Authentication.** The API and UI have no login. Do not expose the server to the public internet as it is.
- **Language.** The UI labels and some API error messages are in Thai. An English option would help readers outside Thailand.
