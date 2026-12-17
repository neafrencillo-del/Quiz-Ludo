# Technical specification: Quiz Ludo API

Version 1.0.0, SE1 final build. Developer: Nea Frencillo (neafrencillo-del), BSCS 3-1. Group: Group 10.

## 1. Purpose and scope

Quiz Ludo is a quiz race and board game for 1 to 4 players, hosted by a teacher or librarian at the SorSU Bulan Campus library. A host builds a question set, opens a game and gives players a 6-digit join code. Players join with an account and a nickname, answer each question as fast as they can, and earn more points for answering sooner. When the host closes the game, the server decides who completed it. The Library Game Hub reads the finished games and their podiums from `GET /results`, using a secret key.

SE1 covers the backend only: the REST API, the PostgreSQL database, the tests and the deployment. SE2 will add the frontend (the screens for players, hosts and admins) on top of this API. See `se2-handoff.md`.

## 2. Architecture

![Architecture](diagrams/architecture.png)

One request travels through the same path every time. Express receives it and `helmet`, CORS and the JSON parser run first. `currentUser` reads the `Authorization: Bearer` header and loads the account fresh from the database. The route then runs its guard (`requireUser`), the validator rules and `validate`, which answers 400 for bad input. The controller calls one service, the service applies the game rules and calls repositories, and the repositories talk to the models and PostgreSQL. Any error is thrown, not returned, and `error-handler.js` turns it into `{ "error": { "code", "message" } }`. A URL no route matches ends in `not-found.js`, which answers 404 in the same format.

| Layer | Folder | Responsibility | Never |
|---|---|---|---|
| Routes | `src/routes` | Map a method and path to a guard, validators and one controller function | Contain game rules or SQL |
| Validators | `src/validators` | Describe what valid input looks like (type, length, format) with express-validator | Touch the database |
| Controllers | `src/controllers` | Read the request, call one service, choose the status code and shape the response | Decide a game rule or query the database |
| Services | `src/services` | Hold the rules of the game: scoring, status changes, who may do what, completion | Read `req` or `res`, or send an HTTP response |
| Repositories | `src/repositories` | Run the queries and transactions for one kind of data | Decide a business rule |
| Models | `src/models` | Describe the tables and columns for Sequelize | Contain logic |

## 3. Data

The database has 9 tables: `users`, `hosts`, `question_sets`, `questions`, `choices`, `sessions`, `session_players`, `answers` and `token_positions`. Every column is described in [data-dictionary.md](data-dictionary.md).

![ERD](diagrams/erd.png)

The database enforces these rules by itself, and `src/errors/constraint-map.js` turns each one into a clear API error:

| Rule in the database | Constraint | API answer |
|---|---|---|
| One account per school ID | `users_school_id_key` (UNIQUE) | 409 `SCHOOL_ID_TAKEN` |
| One account per email | `users_email_key` (UNIQUE) | 409 `EMAIL_TAKEN` |
| One answer per player per question | `answers_player_question_unique` (UNIQUE) | 409 `ALREADY_ANSWERED` |
| At most one correct choice per question | `choices_one_correct_per_question` (partial UNIQUE index on `is_correct`) | 400 `EXACTLY_ONE_CORRECT` |
| Join codes are unique | `sessions_join_pin_key` (UNIQUE) | 409 `JOIN_CODE_TAKEN` |

Two more rules have no entry in the map because the service checks them first: one seat per account per game (`session_players_session_id_user_id_unique`, so a second join is a rejoin) and one position per choice (`choices_question_position_unique`). Foreign keys keep every row tied to a parent: deleting a question set deletes its questions and choices, and a question set that has games cannot be deleted (`ON DELETE RESTRICT` on `sessions.set_id`). Any constraint that is not in the map becomes a generic 409 `CONFLICT`.

## 4. Security

| Concern | Decision |
|---|---|
| Passwords | Stored only as a bcrypt hash (bcryptjs, cost 10). A password must have at least 8 characters, a letter and a number, and at most 72 bytes because bcrypt ignores the rest. The hash and the password are never returned. |
| Login and tokens | `POST /auth/login` returns a JWT signed with HS256 and `JWT_SECRET`, valid for `JWT_EXPIRES_IN` (1 hour by default). A forged, damaged or expired token is always 401 `INVALID_TOKEN`. A wrong password and an unknown school ID give the same 401 `INVALID_CREDENTIALS`, and the server compares against a dummy hash so both take the same time. |
| Roles | Three roles: PLAYER, HOST, ADMIN. A new account is always a PLAYER, even when the body asks for ADMIN, because `role` has no validator rule and is never read. The role is read fresh from the database on every request, so a role change or a deleted account counts at once. Only an ADMIN can change roles. |
| Input | Every body, parameter and query is checked by an express-validator rule list before a controller runs. Unknown bodies and bad JSON answer 400. Cover pictures must be PNG or JPEG, at most 1 MB, and are saved under a name the server chooses. |
| Your game's trust boundary | The server decides time and score. An answer carries only `question_id` and `choice_id`. The server measures how long the question has been open, applies the scoring rule, and saves the answer and the points in one transaction. `is_correct` is never sent to a player in a question. Only the host moves to the next question, and only to the next one. |
| Browsers (CORS) | Only origins listed in `CORS_ORIGINS` are allowed. Requests with no `Origin` header (curl, Postman, the Hub) are allowed. |
| The Hub | `GET /results` needs the `X-Hub-Key` header. The key is compared in constant time with `HUB_API_KEY`. Without it the answer is 401 `HUB_KEY_REQUIRED`, because results are never public. |

## 5. Quality

The project has 64 Jest tests in 10 files: unit tests that mock the repositories (`jest.mock`) for scoring, gameplay, authentication and the question bank, and HTTP tests that use supertest against a separate `<DB_NAME>_test` database. They cover 82.85% of the lines in `src` (the check asks for 60%). The Postman collection has 107 requests and 193 tests, and it plays a whole game from registration to `/results`. `npm run check` runs the automatic check that GitHub also runs after every push: it rebuilds the database from scratch, runs the migrations up, down and up again, loads the seed data twice, starts the API, and runs the Postman collection and Jest.

## 6. Deployment

The API runs on Render as one free web service plus one free PostgreSQL database, described by `render.yaml`. The build command is `npm ci`. The start command is `npm run start:render`, which runs the migrations, creates the first admin from `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` if it does not exist yet, and starts the server. Render checks `/api/v1/health`. The secrets (`JWT_SECRET`, `HUB_API_KEY`, `CORS_ORIGINS`, the admin credentials) are set in the Render dashboard and never written in a file. The live address is https://quiz-ludo-neafrencillo.onrender.com/api/v1 and the documentation is at `/docs/`. On the free plan the web service goes to sleep after about 15 minutes without requests, so the first request afterwards can take close to a minute, and the free database has a limited lifetime and size.

## 7. Decisions and their reasons

| Decision | Reason | Alternative not taken |
|---|---|---|
| The server measures the answer time and computes the score | A client that sends its own time or points could cheat, and the Hub exchanges results for library services | Trusting `elapsed_ms` and `points` sent by the browser |
| The database enforces uniqueness and the single correct choice, and `constraint-map.js` translates the errors | The rule holds even if two requests arrive at once or someone writes SQL by hand, and the API still answers with a clear code | Checking only in the service, which can miss a race |
| An answer and its points are saved in one transaction | Either both exist or neither does, so a score can never disagree with the answers | Saving the answer and the score in two separate steps |
| A player completes a game by answering every question, decided when the host closes it | It is a rule the Hub can rely on and the server can check from the `answers` table, regardless of win or loss | Letting the client say it finished |
| Roles are read from the database on each request, not trusted from the token | A demoted or deleted account loses access at once, even with a valid token | Putting the role in the token and trusting it until it expires |
| Seeders are tracked in the database (`seederStorage: 'sequelize'`) and a last seeder moves every id counter past the highest seeded id | Running `db:seed` twice does not duplicate data, and new rows do not collide with seeded ids | Hard-coding ids with no counter reset, which caused a 409 on the first join |
