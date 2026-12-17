# User guide: Quiz Ludo API

How each kind of user works with the API. Base URL: https://quiz-ludo-neafrencillo.onrender.com/api/v1. Every endpoint can be tried in Swagger UI at `/docs/`. To try the examples on your own computer, use `http://localhost:3001/api/v1` instead.

## Players

1. **Create an account.** `POST /auth/register` with `school_id` (like `2099-0001`), `full_name`, `email` and `password` (at least 8 characters, with a letter and a number). The answer is 201 with your account. A new account is always a PLAYER.
2. **Log in and keep the token.** `POST /auth/login` with `school_id` and `password`. The answer has a `token`. Send it on every later request as `Authorization: Bearer <token>`. It expires after 1 hour, so log in again when you get 401. `GET /auth/me` shows the account the token belongs to.
3. **Join a game.** Ask the host for the 6-digit code, then `POST /sessions/:code/players` with a `nickname`. You get 201 and a color. You can only join while the game is in the lobby. If you join the same game again, you keep your seat and get 200 instead of a second seat.
4. **Play.** When the host starts the game, `GET /sessions/:code/question` shows the question and its choices (never which one is correct). Answer with `POST /sessions/:code/answers` and `{ "question_id": 1, "choice_id": 2 }`. You get `correct`, `points` and your total `score`. The server measures your time: a correct answer is worth `round(base_points * (1 - elapsed / (2 * time_limit)))`, and a wrong or late answer is worth 0. You can answer each question once, and only the question the game is on now.
5. **See the leaderboard.** `GET /sessions/:code/leaderboard?limit=10` lists the players by score. Players with equal scores share a rank (1, 2, 2, 4).

You have **completed** a game when you answered every question of it before the host closed the game. The server decides this when the host closes the game. Missing a question means you did not complete it, whatever your score.

## Hosts

A host is an account with the HOST role (an admin gives it, see below).

1. **Prepare the content.** `POST /question-sets` with a `title` (and optionally `subject` and `is_public`). Then add questions with `POST /question-sets/:id/questions`: a `question_text`, optional `time_limit_seconds` (5 to 120) and `base_points` (1 to 10000), and 2 to 4 `choices`, each with `choice_text` and `is_correct`. Exactly one choice must be correct. `PUT /question-sets/:id/cover` adds a PNG or JPEG cover picture of at most 1 MB.
2. **Start a game and show the code.** `POST /sessions` with `{ "set_id": 1 }`. The answer has the 6-digit `join_pin`: show it to the players. They join while the game is in the lobby. `GET /sessions/:code/players` lists who has joined. Then `PATCH /sessions/:code` with `{ "status": "RUNNING" }` opens question 1.
3. **Run the game to the end.** Move on with `PATCH /sessions/:code` and `{ "current_position": 2 }`. You can only go to the next question, never back or skip. After the last question, close the game with `{ "status": "CLOSED" }`. Closing decides who completed the game and puts it in `/results`.

## Admins

Admins manage accounts. `GET /users` lists the accounts, and `PATCH /users/:id/role` with `{ "role": "HOST" }` (or PLAYER or ADMIN) changes a role. The change counts at once. On a new server with no seed data, the first admin is created when the server starts, from the `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` settings in the Render dashboard. Log in with those, then promote hosts.

## The Library Game Hub

The Hub reads results with `GET /results` and the header `X-Hub-Key: <the key>`. Without the key the answer is 401. The answer lists every finished game with its `session_code`, `started_at`, `ended_at`, every player (`school_id`, `nickname`, `score`, `completed`, `rank`) and a `podium` with the top 3 completed players. Add `?since=2026-10-20T00:00:00Z` to receive only games that ended after that moment. A `since` that is not a date answers 400. `GET /health` shows whether the API and its database are up, and `GET /game-info` describes the game.

## When something goes wrong

Every error has the same shape: `{ "error": { "code": "...", "message": "..." } }`. Read the `code`; the `message` is for people. The ones you will meet most:

| Status | Code | What it means |
|---|---|---|
| 400 | (validation) | A field is missing or wrong. `details` says which. |
| 400 | `CHOICE_NOT_IN_QUESTION` | The choice belongs to another question. |
| 401 | `INVALID_CREDENTIALS` | Wrong school ID or password. |
| 401 | `INVALID_TOKEN` | The token is missing, forged or expired. Log in again. |
| 403 | (forbidden) | Your role or seat does not allow this, for example answering without a seat. |
| 404 | `SESSION_NOT_FOUND` | No game has that code. |
| 409 | `SCHOOL_ID_TAKEN` | That school ID already has an account. |
| 409 | `SESSION_NOT_JOINABLE` | The game has already started. |
| 409 | `SESSION_FULL` | All seats are taken. |
| 409 | `SESSION_NOT_RUNNING` | The host has not started the game, or it is closed. |
| 409 | `NOT_CURRENT_QUESTION` | You answered a question the game is not on. |
| 409 | `ALREADY_ANSWERED` | You already answered this question. |
| 409 | `NO_MORE_QUESTIONS` | That was the last question: close the game. |
