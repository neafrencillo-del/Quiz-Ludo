# Development journey: Quiz Ludo API

Student: Nea Frencillo · Section: 3-1 · Group: Group 10

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: [add your dates] · Time spent: [add hours]
- Goal: Let people register, log in with a token, and give each route a role guard.
- What I built: `auth.validator.js`, `auth.service.js`, `auth.controller.js`, `auth.routes.js`, `user.validator.js`, `user.service.js`, `user.controller.js`, `user.routes.js`, a demo-admin seeder, and a Postman collection with 69 tests.
- Evidence: [add pull request link] · [add 2 or 3 commit hashes from `git log --oneline -5`]
- Problem I hit: Login and register answered 500. `env.js` had no `jwt` or `bcryptRounds`, which `token.js` and `password.js` need. Later, some errors had the wrong format because `error-handler.js`, `validate.js` and `require-user.js` were older versions, and `routes/index.js` had no `currentUser`, so tokens were never read.
- How I solved it: I read the server error, compared my files with the kit, and fixed them one at a time, checking with Postman after each change.
- Decision I made and why: A new account is always a PLAYER, and the role rule is not in the register validator. The cost: only an admin can make hosts.
- Changes to my design set: `sessions` and `session_players` did not yet have the columns that `/results` needs (code, nickname, score, ended_at). I added them in M2 and M3.
- What I would explain to a classmate: A wrong password and an unknown school ID give the same 401, so nobody can find out which accounts exist.
- AI tools: [say what you used it for, for example "debugging help"]

## M2 · The question bank
- Dates worked: [add your dates] · Time spent: [add hours]
- Goal: Create question sets, questions and choices endpoints with authorization rules.
- What I built: `question-set.routes.js`, `question-set.controller.js`, `question-set.service.js`, `question.service.js` and validators, plus cover picture upload.
- Evidence: [add pull request link] · [add commit hashes]
- Problem I hit: Making sure hosts could edit only their own sets while admins keep full access.
- How I solved it: Added ownership checks inside `question-set.service.js` against `user.user_id` and `user.role === 'ADMIN'`.
- Decision I made and why: Restricted the question bank to `HOST` and `ADMIN` with `requireUser('HOST', 'ADMIN')`. The cost: players cannot browse sets.
- Changes to my design set: none
- What I would explain to a classmate: A question set must validate who owns it and whether it is public before another host may run a game with it.

## M3 · Gameplay
- Dates worked: [add your dates] · Time spent: [add hours]
- Goal: Implement server-authoritative scoring, question progression, and shared-rank leaderboards.
- What I built: `gameplay.service.js`, `session.service.js`, `player.service.js`, `scoring.service.js`, the `question_started_at` column, and the session routes.
- Evidence: [add pull request link] · [add commit hashes]
- Problem I hit: Preventing client-side score tampering and duplicate answer submissions.
- How I solved it: Calculated elapsed time on the server using `question_started_at`, and wrapped each answer insert and score update in a database transaction with a unique `(player_id, question_id)` constraint.
- Decision I made and why: Used shared ranking (1, 2, 2, 4) for ties, so players with identical scores get the same place.
- Changes to my design set: Added `question_started_at` to the `sessions` table.
- What I would explain to a classmate: Never trust a time reported by the client. Record the server timestamp when a question opens and compute the score on the backend.

## M4 · Automated tests and server preparation
- Dates worked: [add your dates] · Time spent: [add hours]
- Goal: Prove the API works with automated tests and make it ready to run on a server.
- What I built: unit tests for auth, scoring, gameplay and questions (`tests/unit/`), HTTP tests with supertest for the API, question bank, gameplay and Hub endpoints (`tests/api/`), a test database set-up (`tests/setup/`), `scripts/create-admin.js` and `render.yaml`.
- Evidence: [add pull request link] · [add commit hashes]
- Problem I hit: [describe one real error you hit while writing or running the tests]
- How I solved it: [what you tried and what worked]
- Decision I made and why: The tests rebuild a separate `<DB_NAME>_test` database every run, so my own data is never touched. The cost: each run takes longer.
- Changes to my design set: none
- What I would explain to a classmate: A unit test replaces the database with a mock so it tests one rule; an HTTP test goes through the whole app and the real database.

## M5 · API documentation and deployment
- Dates worked: [add your dates] · Time spent: [add hours]
- Goal: Document every endpoint and put the API online.
- What I built: `src/docs/openapi.yaml` with all 26 operations, Swagger UI at `/docs`, `src/docs/openapi.js` that loads the YAML, and the Render Blueprint.
- Evidence: [add pull request link] · [add commit hashes] · [add the live URL]
- Problem I hit: The Swagger page was served from a small hand-written file that listed only a few endpoints, while the full document sat unused.
- How I solved it: I made `openapi.js` read `openapi.yaml`, so Swagger UI and `/openapi.json` always show the same, complete document.
- Decision I made and why: One source of truth for the docs. The cost: I must keep the YAML up to date when an endpoint changes.
- Changes to my design set: none
- What I would explain to a classmate: Documentation you write by hand in two places will drift apart; generate one from the other.

## M6 · The SE1 portfolio and the release
- Dates worked: [add your dates] · Time spent: [add hours]
- Goal: Hand over a complete, documented 1.0.0 build.
- What I built: `docs/technical-spec.md`, `data-dictionary.md`, `api-reference.md`, `user-guide.md`, `se2-handoff.md`, six diagrams, and `CHANGELOG.md`.
- Evidence: [add pull request link] · [add commit hashes] · [add release tag]
- Problem I hit: The data dictionary described an older design (a `nickname` column on users, no `choices` or `answers`).
- How I solved it: I rewrote it from the migrations, table by table.
- Decision I made and why: The board part of the game (`token_positions`) is stored but not playable in SE1. I documented it as a backlog item for SE2 instead of leaving it half built.
- Changes to my design set: The ERD and data dictionary now match the migrations.
- What I would explain to a classmate: A data dictionary is only useful if it matches the real database, so check it against the migrations.

## M7 · The Test Report
- Dates worked: [add your dates] · Time spent: [add hours]
- [Write this entry after you finish the test report.]
