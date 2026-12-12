module.exports = {
  uq_users_school_id: {
    status: 409,
    code: 'SCHOOL_ID_TAKEN',
    message: 'An account already uses that school ID.',
  },
  users_school_id_key: {
    status: 409,
    code: 'SCHOOL_ID_TAKEN',
    message: 'An account already uses that school ID.',
  },
  uq_users_email: {
    status: 409,
    code: 'EMAIL_TAKEN',
    message: 'An account already uses that email address.',
  },
  users_email_key: {
    status: 409,
    code: 'EMAIL_TAKEN',
    message: 'An account already uses that email address.',
  },
  uq_sessions_join_pin: {
    status: 409,
    code: 'JOIN_CODE_CONFLICT',
    message: 'A session with that joining code already exists. Please try again.',
  },
  ck_sessions_join_pin_six_digits: {
    status: 409,
    code: 'INVALID_JOIN_CODE',
    message: 'A game joining code must contain exactly six digits.',
  },
  uq_session_players_session_user: {
    status: 409,
    code: 'PLAYER_ALREADY_JOINED',
    message: 'This account already has a seat in that game session.',
  },
  session_players_session_id_user_id_unique: {
    status: 409,
    code: 'PLAYER_ALREADY_JOINED',
    message: 'This account already has a seat in that game session.',
  },
  uq_session_players_session_color: {
    status: 409,
    code: 'SEAT_TAKEN',
    message: 'That seat is already occupied in this game session.',
  },
  uq_session_players_session_nickname: {
    status: 409,
    code: 'NICKNAME_TAKEN',
    message: 'That nickname is already used in this game session.',
  },
  uq_session_players_session_nickname: {
    status: 409,
    code: 'NICKNAME_TAKEN',
    message: 'That nickname is already used in this game session.',
  },
  ck_session_players_nonnegative_score: {
    status: 409,
    code: 'INVALID_SCORE',
    message: 'A player score cannot be negative.',
  },
  question_sets_host_id_fkey: {
    status: 409,
    code: 'HOST_NOT_FOUND',
    message: 'The selected host account does not exist.',
  },
  questions_set_id_fkey: {
    status: 409,
    code: 'QUESTION_SET_NOT_FOUND',
    message: 'The selected question set does not exist.',
  },
  sessions_set_id_fkey: {
    status: 409,
    code: 'QUESTION_SET_IN_USE',
    message: 'A question set used by a game session cannot be deleted.',
  },
  sessions_user_id_fkey: {
    status: 409,
    code: 'HOST_NOT_FOUND',
    message: 'The selected host account does not exist.',
  },
  session_players_session_id_fkey: {
    status: 409,
    code: 'SESSION_NOT_FOUND',
    message: 'The selected game session does not exist.',
  },
  session_players_user_id_fkey: {
    status: 409,
    code: 'USER_NOT_FOUND',
    message: 'The selected player account does not exist.',
  },
  hosts_user_id_fkey: {
    status: 409,
    code: 'USER_NOT_FOUND',
    message: 'The selected host account does not exist.',
  },
  token_positions_player_id_fkey: {
    status: 409,
    code: 'PLAYER_NOT_FOUND',
    message: 'The selected player does not exist.',
  },
};
