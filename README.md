# Quiz Ludo API

Quiz Ludo is a multiplayer trivia game built around a classic board-game race. Players join a host's session with a six-digit code and advance by answering quiz questions. This repository contains the Express API for the CS 313 Software Engineering 1 project.

## Technologies

- Node.js 22 or newer
- Express 5
- PostgreSQL 16 or newer
- Sequelize 6 and sequelize-cli
- express-validator for request validation
- Morgan for request logging

## Installation

1. Install Node.js and PostgreSQL.
2. Open this project folder in a terminal and install the dependencies:

   ```text
   npm install
   ```

3. Copy `.env.example` to `.env` and set values for your local PostgreSQL database.
4. Create the database, run the migrations, and load the demo data:

   ```text
   npm run db:create
   npm run db:migrate
   npm run db:seed
   ```

5. Start the API:

   ```text
   npm run dev
   ```

The API listens at `http://localhost:3001/api/v1` by default. `npm start` starts it without the file watcher.

## Environment configuration

| Variable | Example | Purpose |
|---|---|---|
| `NODE_ENV` | `development` | Application environment. The temporary demo identity middleware is disabled in production. |
| `PORT` | `3001` | HTTP port |
| `DB_HOST` | `127.0.0.1` | PostgreSQL server |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `quiz_ludo` | Database name |
| `DB_USER` | `postgres` | Database user |
| `DB_PASSWORD` | your local password | Database password; keep it private |
| `HUB_API_KEY` | `local-demo-key` | Key accepted by the results endpoint |

The API and Sequelize CLI load the same `.env` configuration. Never use a real password or deployment key in shared examples.

## Database

The Week 11 migration preserves the existing tables and adds fields needed by the API:

- `users`: account identity and role.
- `hosts`: host profiles linked to user accounts.
- `question_sets`: host-owned quiz sets with a title, subject, and public/private flag.
- `questions`: multiple-choice questions stored with their answer options.
- `sessions`: host, quiz set, six-digit joining code, status, and lifecycle timestamps.
- `session_players`: a user's color seat, nickname, score, and status within a session.
- `token_positions`: the board position associated with a player.

Question sets and sessions reference their host account. Existing sessions, players, and token positions keep their original table names and relationships. The migration adds the joining code and player fields needed for Week 11 without dropping existing rows. The four existing Ludo colors (`red`, `blue`, `green`, `yellow`) are the seats and capacity. Unique joining codes, seats, and one account per session are enforced by database constraints. A player may keep historical records in closed sessions but can join only one active session at a time.

The supplied lab/assignment PDFs were not in the workspace. The implementation therefore follows the existing PostgreSQL schema and game fields, then adds the minimum session/player fields needed for Week 11. Confirm these inferred lifecycle rules against the instructor's copies before using the API outside the lab.

Useful database commands:

| Command | Purpose |
|---|---|
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:migrate:status` | Show migration status |
| `npm run db:seed` | Load demo accounts, quiz content, and a finished sample game |
| `npm run db:check` | Print table row counts |

The seed accounts are:

| Role | Demo identity |
|---|---|
| Host | `2099-0001` |
| Second host (ownership tests) | `2099-0099` |
| Players | `2099-0101` through `2099-0104` |

## Demo authentication

Week 11 login is not implemented yet. In development, send a seeded school ID in the `X-Demo-User` header, for example:

```text
X-Demo-User: 2099-0001
```

This is only a lab stand-in: a caller can claim any seeded identity. It is not authentication and must not be enabled in production. The API requires a `HOST` or `ADMIN` role for host management routes. Players can retrieve session details by code and join sessions when identified by a seeded account.

## API

All API paths are under `/api/v1`. JSON request bodies must be objects. Error responses use:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "A field needs attention."
  }
}
```

Validation errors are HTTP 400 and include a `details` array with the invalid field and message. Authentication, role/ownership, missing-resource, and business-rule errors use 401, 403, 404, and 409 respectively.

### Host-owned question sets

All question-set endpoints require a `HOST` or `ADMIN` demo account. Hosts can manage only their own records; admins can manage all records. The API assigns `host_id` from the authenticated account and rejects client-supplied owner or other unknown fields.

| Method | Path | Purpose | Success |
|---|---|---|---|
| `GET` | `/question-sets` | List the caller's sets (admins see all) | 200 |
| `GET` | `/question-sets/:setId` | Retrieve one set | 200 |
| `POST` | `/question-sets` | Create a set | 201 |
| `PATCH` | `/question-sets/:setId` | Update `title`, `subject`, and/or `is_public` | 200 |
| `DELETE` | `/question-sets/:setId` | Delete a set not referenced by a game session | 204 |

Create example:

```json
{
  "title": "Library Orientation",
  "subject": "Library services",
  "is_public": true
}
```

### Game sessions and player joining

| Method | Path | Purpose | Access | Success |
|---|---|---|---|---|
| `GET` | `/sessions` | List hosted sessions | Host/admin | 200 |
| `GET` | `/sessions/:sessionId` | Retrieve a hosted session | Host/admin | 200 |
| `POST` | `/sessions` | Create a waiting lobby and server-generated six-digit code | Host/admin | 201 |
| `PATCH` | `/sessions/:sessionId` | Change status to `STARTED` or `CLOSED` (or repeat current status) | Owning host/admin | 200 |
| `GET` | `/sessions/code/:joinCode` | Retrieve session information by six-digit code | Authenticated account | 200 |
| `POST` | `/sessions/join` | Join or rejoin by code | Authenticated account | 201 first join; 200 rejoin |

Create session body:

```json
{
  "set_id": 1
}
```

The server creates it in `WAITING` status and returns its joining code. A host may start it after the required minimum player count has joined. A waiting session can be started or closed; a started session can only be closed. New players cannot join a started or closed session.

Join body:

```json
{
  "join_code": "418263",
  "nickname": "Player One"
}
```

Rejoining an open session returns the same player record, color seat, and score. A player cannot join another active session. Relevant conflicts include `ALREADY_IN_GAME`, `SESSION_FULL`, `SESSION_ALREADY_STARTED`, and `SESSION_CLOSED`. Session status values are returned as `WAITING`, `STARTED`, or `CLOSED`; legacy `active` records are treated as started. Capacity is four seats, matching the existing red/blue/green/yellow board colors.

### Existing Hub endpoints

| Method | Path | Purpose | Success |
|---|---|---|---|
| `GET` | `/health` | API and database health | 200 (503 if database unavailable) |
| `GET` | `/game-info` | Public game metadata | 200 |
| `GET` | `/results` | Finished games and ranked player results; requires `X-Hub-Key` | 200 |
| `GET` | `/results?since=2026-10-20T00:00:00Z` | Filter finished games by end time | 200; invalid timestamp is 400 |

## Postman tests

Import `postman/Quiz-Ludo-Week11.postman_collection.json` into Postman. Set its `baseUrl` to the local API address and its `hubKey` to the value in your `.env`. The collection includes request assertions for the existing Hub endpoints, CRUD, validation, ownership, role restrictions, session creation, joining/rejoining, status conflicts, and other failure paths.

The collection uses the seeded demo identities listed above. It fills a second session with four different accounts to verify the full-session conflict. It also checks `ALREADY_IN_GAME` while the first session is still open.

## Development checks

Use `npm run db:migrate:status` to verify schema migration state and `npm run db:check` to inspect seeded rows. Avoid database reset commands on a database containing data you need to keep.
