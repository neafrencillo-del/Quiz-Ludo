const { randomInt } = require('crypto');
const gameInfo = require('../config/game-info');
const questionSetRepository = require('../repositories/question-set.repository');
const sessionRepository = require('../repositories/game-session.repository');
const userRepository = require('../repositories/user.repository');
const { conflict, forbidden, notFound } = require('../errors/app-error');

const SEAT_COLORS = ['red', 'blue', 'green', 'yellow'];

function sessionStatus(session) {
  const status = String(session.status).toUpperCase();
  return status === 'ACTIVE' ? 'STARTED' : status;
}

function ensureHost(session, user) {
  if (user.role !== 'ADMIN' && session.user_id !== user.user_id) {
    throw forbidden('You may only manage game sessions that you host.');
  }
}

function serializeSession(session, playerCount) {
  return { ...session.toJson(playerCount), max_players: gameInfo.max_players };
}

async function list(user) {
  const sessions = await sessionRepository.list(user.role === 'ADMIN' ? undefined : user.user_id);
  return sessions.map((session) => serializeSession(session));
}

async function get(sessionId, user) {
  const session = await sessionRepository.findById(sessionId);
  if (!session) throw notFound('SESSION_NOT_FOUND', 'The game session does not exist.');
  ensureHost(session, user);
  const playerCount = await sessionRepository.countPlayers(session.session_id);
  return serializeSession(session, playerCount);
}

async function getByJoinPin(joinPin) {
  const session = await sessionRepository.findByJoinPin(joinPin);
  if (!session) throw notFound('SESSION_NOT_FOUND', 'No game session uses that joining code.');
  const playerCount = await sessionRepository.countPlayers(session.session_id);
  return serializeSession(session, playerCount);
}

async function create(values, user) {
  const questionSet = await questionSetRepository.findById(values.set_id);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', 'The question set does not exist.');
  if (user.role !== 'ADMIN' && questionSet.host_id !== user.user_id) {
    throw forbidden('You may only start sessions with question sets that you own.');
  }

  const joinPin = String(randomInt(100000, 1000000));
  const session = await sessionRepository.create({
    ...values,
    user_id: user.user_id,
    join_pin: joinPin,
    status: 'waiting',
  });
  return serializeSession(session, 0);
}

async function changeStatus(sessionId, status, user) {
  return sessionRepository.withTransaction(async (transaction) => {
    const session = await sessionRepository.lockById(sessionId, transaction);
    if (!session) throw notFound('SESSION_NOT_FOUND', 'The game session does not exist.');
    ensureHost(session, user);
    const currentStatus = sessionStatus(session);
    if (currentStatus === status) {
      const count = await sessionRepository.countPlayers(session.session_id, transaction);
      return serializeSession(session, count);
    }

    const validTransition =
      (currentStatus === 'WAITING' && ['STARTED', 'CLOSED'].includes(status))
      || (currentStatus === 'STARTED' && status === 'CLOSED');
    if (!validTransition) {
      throw conflict('INVALID_STATUS_TRANSITION', `A ${currentStatus} session cannot change to ${status}.`);
    }

    if (status === 'STARTED') {
      const count = await sessionRepository.countPlayers(session.session_id, transaction);
      if (count < gameInfo.min_players) {
        throw conflict('NOT_ENOUGH_PLAYERS', `At least ${gameInfo.min_players} player must join before the session starts.`);
      }
      const updated = await sessionRepository.update(session, { status: status.toLowerCase(), started_at: new Date() }, transaction);
      return serializeSession(updated, count);
    }

    const updated = await sessionRepository.update(
      session,
      { status: status.toLowerCase(), ended_at: new Date() },
      transaction
    );
    const count = await sessionRepository.countPlayers(session.session_id, transaction);
    return serializeSession(updated, count);
  });
}

async function join({ join_pin: joinPin, nickname }, user) {
  return sessionRepository.withTransaction(async (transaction) => {
    const lockedUser = await userRepository.lockById(user.user_id, transaction);
    if (!lockedUser) throw notFound('USER_NOT_FOUND', 'The authenticated account no longer exists.');

    const session = await sessionRepository.findByJoinPin(joinPin, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!session) throw notFound('SESSION_NOT_FOUND', 'No game session uses that joining code.');
    if (sessionStatus(session) === 'CLOSED') {
      throw conflict('SESSION_CLOSED', 'This game session is closed and cannot be joined.');
    }

    const existing = await sessionRepository.findPlayerInSession(user.user_id, session.session_id, transaction);
    if (existing) {
      const count = await sessionRepository.countPlayers(session.session_id, transaction);
      return {
        player: existing.toJson(),
        created: false,
        session: serializeSession(session, count),
      };
    }

    const activePlayers = await sessionRepository.findActivePlayersForUser(user.user_id, transaction);
    if (activePlayers.length > 0) {
      throw conflict('ALREADY_IN_GAME', 'You are already in another active game session.');
    }
    if (sessionStatus(session) !== 'WAITING') {
      throw conflict('SESSION_ALREADY_STARTED', 'New players cannot join after the game session has started.');
    }

    const occupied = await sessionRepository.findColors(session.session_id, transaction);
    if (occupied.length >= gameInfo.max_players) {
      throw conflict('SESSION_FULL', 'This game session has reached its player limit.');
    }
    const occupiedColors = new Set(occupied.map((player) => player.color));
    const color = SEAT_COLORS.find((seatColor) => !occupiedColors.has(seatColor));
    if (!color) throw conflict('SESSION_FULL', 'This game session has reached its player limit.');

    const player = await sessionRepository.createPlayer({
      session_id: session.session_id,
      user_id: user.user_id,
      nickname,
      color,
      score: 0,
      status: 'JOINED',
      joined_at: new Date(),
    }, transaction);
    const count = await sessionRepository.countPlayers(session.session_id, transaction);
    return {
      player: player.toJson(),
      created: true,
      session: serializeSession(session, count),
    };
  });
}

module.exports = { list, get, getByJoinPin, create, changeStatus, join, serializeSession };
