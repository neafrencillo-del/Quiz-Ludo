# Data dictionary: Quiz Ludo API

Nine tables in PostgreSQL, built by the migrations in `db/migrations/`. Keys: PK = primary key, FK = foreign key, UQ = unique.

## `users`
Accounts of players, hosts and admins.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | PK | Identifier of the account |
| `school_id` | varchar(50) | no | | UQ | Student or staff school ID, used to log in (like `2099-0003`) |
| `full_name` | varchar(100) | no | | | The person's full name |
| `email` | varchar(100) | no | | UQ | Email address |
| `role` | varchar(20) | no | `PLAYER` | | `PLAYER`, `HOST` or `ADMIN`; new accounts are always PLAYER |
| `password_hash` | varchar(60) | yes | | | bcrypt hash of the password; never returned by the API |
| `created_at` | timestamp | no | now | | When the account was created |

## `hosts`
Host profiles (one row per account that may run games).

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `host_id` | integer | no | auto number | PK | Identifier of the host profile |
| `user_id` | integer | no | | FK users.user_id (cascade) | The account that is a host |
| `created_at` | timestamp | no | now | | When the profile was created |

## `question_sets`
A host's quiz.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `set_id` | integer | no | auto number | PK | Identifier of the question set |
| `host_id` | integer | no | | FK users.user_id (cascade) | The account that owns the set |
| `title` | varchar(150) | no | | | Title of the quiz |
| `subject` | varchar(60) | yes | | | Subject or topic |
| `is_public` | boolean | no | `false` | | Whether other hosts may run games with this set |
| `picture` | varchar(255) | yes | | | Path of the cover picture under `/uploads/covers/` |
| `created_at` | timestamp | no | now | | When the set was created |

## `questions`
One question of a set.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no | auto number | PK | Identifier of the question |
| `set_id` | integer | no | | FK question_sets.set_id (cascade) | The set the question belongs to |
| `question_text` | text | no | | | The question shown to players |
| `position` | integer | no | 1 | | Order of the question in the set (1, 2, 3 ...) |
| `time_limit_seconds` | integer | no | 20 | | Seconds players have to answer (5 to 120) |
| `base_points` | integer | no | 1000 | | Points for an instant correct answer (1 to 10000) |
| `created_at` | timestamp | no | now | | When the question was created |

## `choices`
The 2 to 4 answer options of a question; exactly one is correct.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `choice_id` | integer | no | auto number | PK | Identifier of the choice |
| `question_id` | integer | no | | FK questions.question_id (cascade) | The question the choice belongs to |
| `choice_text` | varchar(255) | no | | | Text of the option |
| `is_correct` | boolean | no | `false` | One true per question (partial unique index `choices_one_correct_per_question`) | Whether this option is the right answer |
| `position` | integer | no | | UQ with `question_id` (`choices_question_position_unique`) | Order of the option (1 to 4) |

## `sessions`
One game, from lobby to close.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | integer | no | auto number | PK | Identifier of the game |
| `user_id` | integer | yes | | FK users.user_id (set null on delete) | The host who runs the game (`host_id` in the code) |
| `set_id` | integer | yes | | FK question_sets.set_id (restrict) | The question set being played |
| `join_pin` | varchar(6) | yes | | UQ (`sessions_join_pin_key`) | 6-digit code players use to join |
| `status` | varchar(50) | no | `LOBBY` | | `LOBBY`, `RUNNING` or `CLOSED` |
| `max_players` | integer | no | 4 | | Seats in the game |
| `current_position` | integer | no | 0 | | Position of the question the game is on (0 before it starts) |
| `question_started_at` | timestamp | yes | | | When the current question opened; the server's clock for scoring |
| `started_at` | timestamp | yes | | | When the host started the game |
| `ended_at` | timestamp | yes | | | When the host closed the game |
| `created_at` | timestamp | no | now | | When the game was created |
| `updated_at` | timestamp | no | now | | Last change |

## `session_players`
One seat per account per game.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `player_id` | integer | no | auto number | PK | Identifier of the seat |
| `session_id` | integer | no | | FK sessions.session_id (cascade); UQ with `user_id` | The game |
| `user_id` | integer | no | | FK users.user_id (cascade) | The player's account |
| `color` | varchar(50) | no | | | Token color given on joining |
| `nickname` | varchar(24) | yes | | | Name shown on the leaderboard (2 to 24 characters) |
| `score` | integer | no | 0 | | Total points so far |
| `completed` | boolean | no | `false` | | True when the player answered every question before the game was closed |
| `last_seen_at` | timestamp | yes | | | Last time the player was seen in the game |
| `joined_at` | timestamp | no | now | | When the player joined |

## `answers`
One answer per player per question.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | integer | no | auto number | PK | Identifier of the answer |
| `player_id` | integer | no | | FK session_players.player_id (cascade); UQ with `question_id` | Who answered |
| `question_id` | integer | no | | FK questions.question_id (cascade) | Which question |
| `choice_id` | integer | no | | FK choices.choice_id (cascade) | The option chosen |
| `is_correct` | boolean | no | | | Whether the choice was right (decided by the server) |
| `elapsed_ms` | integer | no | | | Milliseconds between the question opening and the answer, measured by the server |
| `points_awarded` | integer | no | 0 | | Points earned for this answer |
| `answered_at` | timestamp | no | now | | When the answer arrived |

## `token_positions`
Board token positions (stored for the Ludo board; no endpoint moves tokens yet).

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `position_id` | integer | no | auto number | PK | Identifier of the row |
| `player_id` | integer | no | | FK session_players.player_id (cascade) | The seat that owns the token |
| `position` | integer | no | 0 | | Square the token is on |
| `updated_at` | timestamp | no | now | | Last move |
