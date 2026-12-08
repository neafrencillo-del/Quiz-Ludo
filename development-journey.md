# Development journey: Quiz Ludo API

Student: [your name] · Section: [3-1 or 3-2] · Group: Group 10

## M1 · Accounts, passwords and tokens

- Dates worked: [your dates] · Time spent: [hours]
- Goal: Let people register, log in with a token, and give each route a role guard.
- What I built: auth.validator.js, auth.service.js, auth.controller.js, auth.routes.js,
  user.validator.js, user.service.js, user.controller.js, user.routes.js, a demo-admin
  seeder, and a Postman collection with 69 tests.
- Evidence: [pull request link] · [run git log --oneline -5 and paste 2 or 3 hashes]
- Problem I hit: Login and register answered 500. env.js had no jwt or bcryptRounds,
  which token.js and password.js need. Later, some errors had the wrong format because
  error-handler.js, validate.js and require-user.js were older versions, and
  routes/index.js had no currentUser, so tokens were never read.
- How I solved it: I read the server error, compared my files with the kit, and
  fixed them one at a time, checking with Postman after each change.
- Decision I made and why: A new account is always a PLAYER, and the role rule is not in
  the register validator. The cost: only an admin can make hosts.
- Changes to my design set: sessions and session_players do not yet have the columns that
  /results needs (code, nickname, score, ended_at). I will add them in M2 and M3.
  For now /results returns an empty list.
- What I would explain to a classmate: A wrong password and an unknown school ID give
  the same 401, so nobody can find out which accounts exist.
- AI tools: [say what you used it for, for example "debugging help"]