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

- Dates worked: [your dates] · Time spent: [hours]
- Goal: Let hosts manage question sets and their questions, with paging, search and a cover picture.
- What I built: Question and Session models, question repository, service, controller and validator, paging and search on /question-sets, nested /question-sets/:id/questions, the cover upload, a migration for the missing columns, a finished demo game, and a Question bank folder in Postman (50 requests).
- Evidence: [pull request link] · [two or three commit hashes from git log --oneline -5]
- Problem I hit: /results crashed because the tables had no code, nickname, score or ended_at. The demo seeder then failed with a duplicate session_id, because older seeders typed their IDs in.
- How I solved it: I added a migration for the columns, and made the new seeder compute its own IDs and move the counters forward.
- Decision I made and why: The server chooses a question's position inside a transaction with the set row locked, so two requests at once cannot get the same number. The cost: a little more code per insert.
- Changes to my design set: sessions now have code, question_set_id, started_at and ended_at; players have nickname, score and completed; questions have position; question sets have cover.
- What I would explain to a classmate: Column names cannot be bound as SQL parameters, so ?sort= must be one of a fixed list, and a search word is bound safely.
- AI tools: [say what you used it for]

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
