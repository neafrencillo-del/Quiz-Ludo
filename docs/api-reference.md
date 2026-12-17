# API reference: Quiz Ludo API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Is the API up, and can it reach the database? | nothing | 200, 503 |
| GET | `/game-info` | What the Hub shows about this game | nothing | 200 |
| GET | `/results` | Finished games, every player, and the podium | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Create a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | School ID and password in, a token out | nothing | 200, 400, 401 |
| GET | `/auth/me` | The account of the token | login | 200, 401 |
| GET | `/users` | List all accounts (admin only) | login | 200, 401, 403 |
| PATCH | `/users/{id}/role` | Change the role of an account (admin only) | login | 200, 400, 401, 403, 404 |

## Question bank

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets (hosts and admins) | login | 200, 400, 401, 403 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Read one question set (add include=questions for its questions) | login | 200, 401, 403, 404 |
| PATCH | `/question-sets/{id}` | Change a question set (owner or admin) | login | 200, 400, 401, 403, 404 |
| DELETE | `/question-sets/{id}` | Delete a question set (owner or admin) | login | 204, 401, 403, 404 |
| GET | `/question-sets/{id}/questions` | List the questions of a set | login | 200, 401, 403, 404 |
| POST | `/question-sets/{id}/questions` | Add a question with its choices to a set | login | 201, 400, 401, 403, 404 |
| PATCH | `/question-sets/{id}/questions/{questionId}` | Change a question (and optionally replace its choices) | login | 200, 400, 401, 403, 404 |
| DELETE | `/question-sets/{id}/questions/{questionId}` | Delete a question | login | 204, 401, 403, 404 |
| PUT | `/question-sets/{id}/cover` | Upload a cover picture (PNG or JPEG, 1 MB at most; owner only) | login | 200, 400, 401, 403, 404 |

## Games

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a game from a question set (host or admin) | login | 201, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}` | Read a game by its join code | nothing | 200, 400, 404 |
| PATCH | `/sessions/{code}` | Start, advance or close a game (the host of the game or an admin) | login | 200, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}/players` | List the players of a game | nothing | 200, 400, 404 |
| POST | `/sessions/{code}/players` | Join a game with a nickname (only while it is in the lobby) | login | 201, 200, 400, 401, 404, 409 |

## Gameplay

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions/{code}/question` | Read the question the game is on (never shows which choice is correct) | login | 200, 401, 403, 404, 409 |
| POST | `/sessions/{code}/answers` | Answer the current question (the server measures the time) | login | 201, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}/leaderboard` | Players ranked by score; equal scores share a rank (1, 2, 2, 4) | login | 200, 400, 401, 404 |

