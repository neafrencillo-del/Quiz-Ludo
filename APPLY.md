# How to apply this update (Windows PowerShell, one line at a time)

This zip holds ONLY the files that are new or changed. Copy them over your repository
(keep the same folder names), starting from an up-to-date `main`.

I could not run PostgreSQL or Jest where I wrote this. I checked the syntax of every file,
the scoring rule and the order of the answer checks, but NOT the database. You run
`npm run check` and `npm test`; if a line is red, paste it to me.

## 0. Before you copy
    git switch main
    git pull
    npm install

## 1. Question bank (M2) - branch feature/question-bank
    git switch -c feature/question-bank
Copy these from the zip, then commit them in small steps:
- db/migrations/20261210000000-extend-game-schema.js          -> commit "feat(db): add choices, answers and game columns"
- db/seeders/*  (3 files)                                      -> commit "feat(db): seed choices for the demo question"
- src/models/*  src/config/*                                   -> commit "feat: models for questions, choices, sessions, answers"
- src/repositories/question*.js  src/services/question*.js
  src/validators/question-set.validator.js  src/controllers/question-set.controller.js
  src/routes/question-set.routes.js  src/errors/constraint-map.js  src/app.js
                                                               -> commit "feat: question bank with paging, search and cover upload"
    npm run db:reset
    npm run check

## 2. Gameplay (M3) - branch feature/gameplay
    git switch -c feature/gameplay
- src/services/{scoring,gameplay,session,player}.service.js, src/repositories/{session,player,answer}.repository.js
- src/controllers/session.controller.js, src/routes/session.routes.js, src/validators/session.validator.js
- src/repositories/results.repository.js
- postman/CS313 API.postman_collection.json (107 requests), postman/fixtures/too-big.png
    npm run check          (lines I and J should turn green)

## 3. Tests and server preparation (M4) - branch feature/tests
- package.json (scripts "test", "test:coverage", "start:render", jest config; sequelize-cli moves to dependencies)
- tests/unit/*.js  tests/api/*.js  tests/setup/helpers.js
    npm install
    npm run test:coverage

Merge each branch through a pull request AFTER its check run, as the module says.

## Things to do yourself
- docs/development-journey.md: your M2 and M3 entries describe files that did not exist in your repository
  (for example gameplay.service.js). Rewrite them in your own words, from what you actually did, and say
  that you used an AI tool and for what.
- Line N: deploy on Render and add the line  Live API: https://<name>.onrender.com/api/v1  to the README.
- Line O: docs placeholders and the six diagrams (not in this update).
- Read every file before you commit it. You must be able to explain each rule in the validation session.
