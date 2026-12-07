# Development journey: Quiz Ludo API

Student: Nea Frencillo · Section: 3-1 · Group: group 10

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: [e.g. Nov 4 to Nov 7, 2026] · Time spent: [hours]
- Goal: [one sentence]
- What I built: [files and endpoints]
- Evidence: [pull request link] · [two or three commit hashes]
- Problem I hit: [the error or wrong behaviour]
- How I solved it: [what you tried, what worked, where you found the answer]
- Decision I made and why: [a rule, a limit or a name, and its cost]
- Changes to my design set: [ERD, data dictionary or endpoint table changes, or "none"]
- What I would explain to a classmate: [one idea, in your own words]

## M2 · The question bank
- Dates worked: [e.g., Nov 15 to Nov 20, 2026] · Time spent: [e.g., 6 hours]
- Goal: Create question sets, questions, and choices endpoints with authorization rules.
- What I built: `question-set.routes.js`, `question-set.controller.js`, `question-set.service.js`, and validators.
- Evidence: [Pull request link] · [commit hashes]
- Problem I hit: Ensuring public vs. private set authorization allowed hosts to edit only their own sets while permitting admins full access.
- How I solved it: Added host ownership checks inside `question-set.service.js` against `user.user_id` and `user.role === 'ADMIN'`.
- Decision I made and why: Restricted `POST /question-sets` access to `HOST` and `ADMIN` roles using `requireUser('HOST', 'ADMIN')` middleware.
- Changes to my design set: "none"
- What I would explain to a classmate: A question set must validate both who owns it and whether it is marked public before letting another user host a game with it.

## M3 · Gameplay
- Dates worked: [e.g., Dec 1 to Dec 7, 2026] · Time spent: [e.g., 8 hours]
- Goal: Implement server-authoritative scoring, question progression, and shared-rank leaderboards.
- What I built: `gameplay.service.js`, `gameplay.controller.js`, `scoring.service.js`, `question_started_at` migration, and updated `session.routes.js`.
- Evidence: [Pull request link] · [commit hashes]
- Problem I hit: Preventing client-side score tampering and duplicate answer submissions.
- How I solved it: Calculated `elapsedMs` on the server using `question_started_at` and wrapped answer inserts and score `.increment()` calls in a database transaction with a unique `(player_id, question_id)` constraint.
- Decision I made and why: Used shared ranking (e.g., 1, 2, 2, 4) for ties so players with identical scores receive equal placement.
- Changes to my design set: Added `question_started_at` timestamp column to `sessions` table.
- What I would explain to a classmate: Never trust client-reported time limits—always record the server timestamp when a question opens and compute decaying score math on the backend.

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
