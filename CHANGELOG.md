# Changelog

All notable changes, newest first.

## 1.0.0 (Weeks 15 to 16): documentation and portfolio
- OpenAPI 3 document for every endpoint, served as Swagger UI at `/docs` and `/api/v1/docs`
- Technical specification, data dictionary, API reference, user guide, SE2 handoff and six diagrams in `docs/`
- Render Blueprint (`render.yaml`) and a start command that migrates the database and creates the first admin

## 0.4.0 (Week 14): gameplay
- Games: host creates a session with a 6-digit code, players join, host starts, moves on and closes it
- Server-measured scoring (`base_points * (1 - elapsed / (2 * time_limit))`) and a leaderboard with shared ranks
- Completion decided when the host closes the game; `/results` now lists finished games and the podium
- Migration `extend-game-schema` (choices, answers, session and player columns) and demo seeders

## 0.3.0 (Week 13): question bank
- Question sets, questions and choices for hosts and admins, with ownership rules
- Pagination, filtering, and cover pictures (PNG or JPEG, 1 MB maximum)

## 0.2.0 (Week 12): accounts
- Register, log in with a token, and role guards for PLAYER, HOST and ADMIN
- Admin endpoints to list accounts and change roles
- Postman collection with automated tests

## 0.1.0 (Weeks 10 to 11): foundation
- Express app, PostgreSQL migrations for the first tables, seed data
- Hub Contract endpoints: `/health`, `/game-info`, `/results`
