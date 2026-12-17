# Quiz Ludo API

Backend API for **Quiz Ludo**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Nea Frencillo (neafrencillo-del), BSCS 3-1
- Group and game concept: Group 10

Live API: https://quiz-ludo-neafrencillo.onrender.com/api/v1

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone https://github.com/neafrencillo-del/Quiz-Ludo.git
cd Quiz-Ludo
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | quiz_ludo | Database name |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |
| JWT_SECRET | (64 random hex characters) | Secret that signs login tokens. Never commit this. |
| JWT_EXPIRES_IN | 1h | How long a login token lasts |
| CORS_ORIGINS | http://localhost:5173 | Frontend addresses allowed to call the API, comma-separated |

## Endpoints (Hub Contract v1.3)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |

## What "completed" means in my game

A player has **completed** a game when they answered **every question** of its question set before the host closed the game. The server decides this when the host closes the game (`PATCH /sessions/:code` with `status: CLOSED`). A player who joined but missed a question is not completed, whatever their score.

## Scoring

The server measures the time and the score; an answer carries only `question_id` and `choice_id`.

```
points = round(base_points * (1 - elapsed / (2 * time_limit)))    correct, and in time
points = 0                                                         wrong, or later than the limit
```

Example: base 1000, limit 20 s, correct after 10 s gives 750. Equal scores share a rank (1, 2, 2, 4).

## Tables

- `users` (accounts: school ID, name, email, role, password hash)
- `hosts` (host profiles, from Week 10)
- `question_sets` (a host's quiz; optional cover picture)
- `questions` (one question of a set: position, time limit, base points)
- `choices` (2 to 4 answer options per question; exactly one is correct)
- `sessions` (a game: join code, status, current question, who hosts it)
- `session_players` (one seat per account per game, with nickname, score and completed)
- `answers` (one answer per player per question)
- `token_positions` (board token positions, from Week 10)

## Playing a game

| Step | Endpoint |
|---|---|
| Host creates a game | `POST /sessions` `{ "set_id": 1 }` |
| Players join | `POST /sessions/:code/players` `{ "nickname": "Ana" }` |
| Host starts it | `PATCH /sessions/:code` `{ "status": "RUNNING" }` |
| Read the question | `GET /sessions/:code/question` |
| Answer | `POST /sessions/:code/answers` `{ "question_id": 1, "choice_id": 2 }` |
| Host goes to the next question | `PATCH /sessions/:code` `{ "current_position": 2 }` |
| Leaderboard | `GET /sessions/:code/leaderboard?limit=10` |
| Host closes the game | `PATCH /sessions/:code` `{ "status": "CLOSED" }` |

## How to run the tests

```
npm test              # unit tests (jest.mock) and HTTP tests (supertest), on the <DB_NAME>_test database
npm run test:coverage # the same, with a coverage report in coverage/
npx newman run "postman/CS313 API.postman_collection.json" --env-var baseUrl=http://localhost:3001/api/v1 --env-var hubKey=dev-hub-key
```

The tests rebuild the separate `<DB_NAME>_test` database every run, so your own data is never touched.

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |

## Demo accounts

| School ID | Role | Password |
|---|---|---|
| ADMIN-001 | ADMIN | QuizLudo123! |
| HOST-001 | HOST | QuizLudo123! |
| HOST-002 | HOST | QuizLudo123! |
| 2099-0003 | HOST | QuizLudo123! |