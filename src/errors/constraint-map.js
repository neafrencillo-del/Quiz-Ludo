module.exports = {
  users_school_id_key: {
    status: 409,
    code: 'SCHOOL_ID_TAKEN',
    message: 'An account with this school ID already exists.',
  },
  users_email_key: {
    status: 409,
    code: 'EMAIL_TAKEN',
    message: 'An account with this email already exists.',
  },
  answers_player_question_unique: {
    status: 409,
    code: 'ALREADY_ANSWERED',
    message: 'You already answered this question.',
  },
  choices_one_correct_per_question: {
    status: 400,
    code: 'EXACTLY_ONE_CORRECT',
    message: 'A question needs exactly one correct choice.',
  },
  sessions_join_pin_key: {
    status: 409,
    code: 'JOIN_CODE_TAKEN',
    message: 'That join code is already in use. Try again.',
  },
};
