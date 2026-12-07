async function changeStatus(code, patch, user) {
  // Support both { status, current_position } or a plain status string if called directly
  const { status, current_position: nextPosition } =
    typeof patch === 'string' ? { status: patch, current_position: undefined } : patch;

  const session = await findOrFail(code);
  if (session.host_id !== user.user_id && user.role !== 'ADMIN') {
    throw forbidden('This game belongs to another host.');
  }

  const changes = {};

  if (status !== undefined && status !== session.status) {
    const allowedNext = NEXT_STATUS[session.status] || [];
    if (!allowedNext.includes(status)) {
      throw conflict('INVALID_STATUS_CHANGE', `A ${session.status} game cannot become ${status}.`);
    }

    changes.status = status;
    if (status === 'RUNNING') {
      const now = new Date();
      changes.started_at = session.started_at ?? now;
      changes.current_position = 1;
      changes.question_started_at = now;
    }
    if (status === 'CLOSED') {
      changes.ended_at = new Date();
    }
  }

  if (nextPosition !== undefined) {
    const targetStatus = changes.status ?? session.status;
    if (targetStatus !== 'RUNNING') {
      throw conflict('GAME_NOT_RUNNING', 'Cannot advance question position when game is not RUNNING.');
    }

    const currentPos = changes.current_position ?? session.current_position ?? 1;
    if (nextPosition !== currentPos + 1) {
      throw conflict(
        'NOT_NEXT_QUESTION',
        `Expected next question position ${currentPos + 1}, received ${nextPosition}.`
      );
    }

    const totalQuestions = await questionRepository.countBySetId(session.set_id);
    if (nextPosition > totalQuestions) {
      throw conflict('NO_MORE_QUESTIONS', 'There are no more questions in this set.');
    }

    changes.current_position = nextPosition;
    changes.question_started_at = new Date();
  }

  if (Object.keys(changes).length === 0) {
    return session;
  }

  return sessionRepository.update(session, changes);
}