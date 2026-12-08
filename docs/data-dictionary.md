# Quiz-Ludo Data Dictionary

## 1. `users`
Stores player and host accounts (Design Change Notice 01).

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `user_id` | `INTEGER` / `UUID` | `PRIMARY KEY` | Unique user identifier |
| `school_id` | `STRING` | `UNIQUE`, `NOT NULL` | Student or faculty school ID |
| `nickname` | `STRING` | `NOT NULL` | Display name in lobbies and leaderboards |
| `password_hash` | `STRING` | `NOT NULL` | Bcrypt password hash (never returned in API responses) |
| `role` | `STRING` | `NOT NULL`, default `'PLAYER'` | Account role (`PLAYER` or `ADMIN`) |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Record creation timestamp |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Last update timestamp |

## 2. `hosts`
Stores host profiles permitted to run game sessions.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `host_id` | `INTEGER` | `PRIMARY KEY` | Unique host identifier |
| `user_id` | `INTEGER` | `FOREIGN KEY -> users.user_id` | Linked user account |
| `display_name` | `STRING` | `NOT NULL` | Host label shown to players |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Record creation timestamp |

## 3. `question_sets`
Groups quiz questions into reusable sets or decks.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `question_set_id` | `INTEGER` | `PRIMARY KEY` | Unique question set identifier |
| `title` | `STRING` | `NOT NULL` | Question set title |
| `description` | `TEXT` | `NULLABLE` | Topic or curriculum summary |
| `created_by` | `INTEGER` | `FOREIGN KEY -> users.user_id` | Author account |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Record creation timestamp |

## 4. `questions`
Stores individual trivia prompts, choices, and answers.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `question_id` | `INTEGER` | `PRIMARY KEY` | Unique question identifier |
| `question_set_id` | `INTEGER` | `FOREIGN KEY -> question_sets.question_set_id` | Parent question set |
| `prompt` | `TEXT` | `NOT NULL` | Question text |
| `choices` | `JSONB` / `TEXT` | `NOT NULL` | Answer options |
| `correct_answer` | `STRING` | `NOT NULL` | Expected answer value or key |
| `points` | `INTEGER` | `NOT NULL`, default `10` | Score awarded for a right answer |

## 5. `sessions`
Represents a Quiz-Ludo match or room lifecycle.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `session_id` | `INTEGER` | `PRIMARY KEY` | Unique session identifier |
| `session_code` | `STRING(6)` | `UNIQUE`, `NOT NULL` | 6-digit join/hub code (`100000`–`999999`) |
| `host_id` | `INTEGER` | `FOREIGN KEY -> hosts.host_id` | Session host |
| `question_set_id` | `INTEGER` | `FOREIGN KEY -> question_sets.question_set_id` | Selected question set |
| `status` | `STRING` | `NOT NULL` | Lifecycle state (`WAITING`, `ACTIVE`, `FINISHED`) |
| `started_at` | `TIMESTAMP` | `NULLABLE` | Game start timestamp |
| `ended_at` | `TIMESTAMP` | `NULLABLE` | Game completion timestamp (`ISO-8601`) |

## 6. `session_players`
Tracks player participation, score, and completion per session.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `player_id` | `INTEGER` | `PRIMARY KEY` | Unique seat/participation record ID |
| `session_id` | `INTEGER` | `FOREIGN KEY -> sessions.session_id` | Target game session |
| `user_id` | `INTEGER` | `FOREIGN KEY -> users.user_id` | Seated player account |
| `score` | `INTEGER` | `NOT NULL`, default `0` | Accumulated quiz score |
| `completed` | `BOOLEAN` | `NOT NULL`, default `false` | Whether player finished the game |
| *Unique Index* | `session_id, user_id` | `UNIQUE` | Enforces one seat per account per game |

## 7. `token_positions`
Tracks Ludo board piece movement for each player in a session.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `token_position_id` | `INTEGER` | `PRIMARY KEY` | Unique token state ID |
| `session_id` | `INTEGER` | `FOREIGN KEY -> sessions.session_id` | Associated game session |
| `player_id` | `INTEGER` | `FOREIGN KEY -> session_players.player_id` | Owning player seat |
| `token_index` | `INTEGER` | `NOT NULL` | Board piece index |
| `position` | `INTEGER` | `NOT NULL`, default `0` | Current board tile / track step |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Last movement timestamp |