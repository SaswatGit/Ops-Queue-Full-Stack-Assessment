# Ops Queue – Full Stack Assessment

## Overview

Ops Queue is a full-stack request management application that automatically assigns incoming requests to agents based on their skills, available capacity, and request priority.

The application provides a dashboard to manage requests, monitor agent workloads, and track assignment results.

## Screenshot
![Ops Queue Dashboard](screenshots/screenshot.png)

## Features

- View all requests and their assignment status.
- Filter requests by priority and assignment status.
- Add new requests with title, priority, required skill, and effort points.
- Automatically assign requests to eligible agents.
- View agent workloads and remaining capacity.
- Track reasons for unassigned requests.
- Persistent SQLite database.
- Automated tests for assignment logic and request validation.

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** SQLite
- **Database Library:** better-sqlite3
- **Testing:** Vitest

## Installation and Setup

Clone the repository:

```bash
git clone https://github.com/SaswatGit/Ops-Queue-Full-Stack-Assessment.git
cd ops-queue
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The SQLite database and required tables are initialized automatically when the application starts. Initial agents and requests are seeded into the database.

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run test` | Run automated tests |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/agents` | Retrieve all agents |
| GET | `/api/requests` | Retrieve all requests |
| POST | `/api/requests` | Create a new request |
| POST | `/api/assign` | Run automatic assignment |
| GET | `/api/summary` | Retrieve dashboard statistics and unassigned requests |

### Create Request Example

**POST** `/api/requests`

```json
{
  "title": "Fix payment API",
  "priority": 1,
  "skill": "api",
  "effortPoints": 2
}
```

Validation rules:
- Title must contain between 3 and 120 characters.
- Priority must be 1, 2, or 3.
- Skill must be `api`, `ui`, `data`, or `security`.
- Effort points must be between 1 and 5.

## Database Design

The application uses two main tables.

### Agents

| Field | Description |
|---|---|
| id | Unique agent identifier |
| name | Agent name |
| skills | Agent's supported skills, stored as JSON |
| capacity | Maximum workload capacity |

### Requests

| Field | Description |
|---|---|
| id | Unique request identifier |
| title | Request title |
| priority | Request priority |
| skill | Required skill |
| effortPoints | Workload required |
| createdAt | Request creation timestamp |
| assignedAgentId | Assigned agent ID |
| unassignedReason | Reason for unsuccessful assignment |

## Assignment Algorithm

The assignment process follows these rules:

1. Only unassigned requests are processed.
2. Requests are sorted by priority (ascending), creation timestamp (ascending), and request ID (ascending).
3. An agent must have the required skill and sufficient remaining capacity.
4. Among eligible agents, the agent with the highest remaining capacity after assignment is selected.
5. If multiple agents have equal remaining capacity, the agent with the lowest ID is selected.
6. If no agent has the required skill, the request receives `no_matching_skill`.
7. If agents have the required skill but insufficient capacity, the request receives `no_capacity`.
8. Existing assignments are never modified during subsequent assignment runs.

The assignment process uses a database transaction to maintain consistency.

## Design Decisions and Assumptions

- SQLite was selected for simple local persistence without requiring a separate database server.
- Agent skills are stored as JSON arrays in the database.
- Request priority uses ascending numerical order, where 1 represents the highest priority.
- Agent capacity is calculated using the total effort points of assigned requests.
- Assignment runs only process requests that have not already been assigned.
- Unassigned requests retain their assignment reason for dashboard visibility.

### Possible Improvements

- Add authentication and role-based access control.
- Add agent and skill management.
- Introduce pagination for large request lists.
- Add assignment history and activity logs.
- Improve automated test coverage with API integration tests.

## Testing

Run the automated tests:

```bash
npm run test
```

The current automated tests cover:

- Requests with no matching agent skill.
- Insufficient agent capacity.
- Selecting the agent with the most remaining capacity.
- Agent selection tie-breaking.
- Idempotent assignment runs.
- Request validation, including valid and invalid inputs.

## Project Status

- Core application functionality: Completed.
- Database persistence: Verified.
- Automated tests: 10 passing.
- ESLint: Passing.
- Production build: Passing.

**Time spent:** 4 hours 30 minutes


## Use of AI tools

I did not use generative AI.

