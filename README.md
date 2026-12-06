# [Quiz Ludo] API

Backend API for **[Quiz Ludo]**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: [Nea Frencillo] ([neafrencillo-del]), BSCS [3-1]
- Group and game concept: [Group 10]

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
git clone [repository-url]
cd [folder-name]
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
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |

## What "completed" means in my game

[A player is considered to have completed a game when they finish all rounds of the Quiz Ludo board match by reaching the final home tile or completing all assigned trivia questions, regardless of whether they won or lost the match.]

## Tables

[- `Players` (Stores player registration, student ID, profile info, and match connection status)
- `Rooms` (Manages active Ludo game lobbies, match states, and player capacity)
- `Questions` (Stores quiz questions, categories, difficulty levels, and multiple-choice options)
- `GameSessions` (Tracks individual player match sessions, current board positions, dice rolls, and scores)
- `MatchResults` (Records final standings, completion timestamps, and scores submitted to the Hub)]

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