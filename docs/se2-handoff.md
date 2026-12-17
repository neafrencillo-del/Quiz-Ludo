# SE2 handoff: building the Quiz Ludo frontend

## Connection

| Item | Value |
|---|---|
| Base URL (production) | https://quiz-ludo-neafrencillo.onrender.com/api/v1 |
| Base URL (local) | http://localhost:3001/api/v1 |
| Contract | Hub Contract v1.3; Swagger UI at `/docs/`, `src/docs/openapi.yaml` |
| CORS | Add the origin of the frontend (for example `http://localhost:5173` while developing, and the deployed address later) to `CORS_ORIGINS`, comma-separated, in the Render dashboard. Any other origin is refused by the browser. |
| Login | `POST /auth/login` returns a `token`. Keep it in memory (or in the app's own storage) and send `Authorization: Bearer <token>` on every request. A 401 with code `INVALID_TOKEN` means it expired or is not valid: clear it and show the login screen. The token lasts 1 hour and there is no refresh endpoint. |
| First request | The free Render server sleeps after about 15 minutes without requests, so the first request can take close to a minute. Show a "waking the server" message and retry `GET /health` before showing an error. |

## Screens and the endpoints they use

| Screen | Endpoints |
|---|---|
| Register and log in | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Join a game (enter code and nickname) | `POST /sessions/:code/players`, `GET /sessions/:code` |
| Lobby (who has joined) | `GET /sessions/:code/players` (poll every few seconds) |
| Question screen (choices, timer) | `GET /sessions/:code/question`, `POST /sessions/:code/answers` |
| Leaderboard | `GET /sessions/:code/leaderboard?limit=10` |
| Host: question sets and questions | `GET/POST /question-sets`, `GET/PATCH/DELETE /question-sets/:id`, `GET/POST /question-sets/:id/questions`, `PATCH/DELETE /question-sets/:id/questions/:questionId`, `PUT /question-sets/:id/cover` |
| Host: control a game | `POST /sessions`, `PATCH /sessions/:code` (status and `current_position`) |
| Admin: accounts | `GET /users`, `PATCH /users/:id/role` |

## Known limits and the SE2 backlog

1. There is no real-time channel: the frontend must poll `GET /sessions/:code`, `/players` and `/question` to see changes. WebSockets or server-sent events would be the next step.
2. The server decides time, so the question timer on screen is only a guide. Show it from `time_limit_seconds`, but expect the server's clock to be the one that counts, and expect a small delay from the network.
3. Tokens last 1 hour and cannot be refreshed, a game can only move forward one question at a time, and cover pictures are stored on the server's disk, which the free Render plan clears on every deploy. A refresh token and external picture storage are backlog items.
4. The board part of the game (`token_positions`) is stored but no endpoint moves the tokens yet. The frontend can show the quiz race now, and the Ludo board needs new endpoints.
