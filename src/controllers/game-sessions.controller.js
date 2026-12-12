const { matchedData } = require('express-validator');
const sessionsService = require('../services/game-sessions.service');

async function list(req, res) {
  const sessions = await sessionsService.list(req.user);
  res.status(200).json({ sessions });
}

async function get(req, res) {
  const { sessionId } = matchedData(req, { locations: ['params'] });
  const session = await sessionsService.get(sessionId, req.user);
  res.status(200).json(session);
}

async function getByJoinCode(req, res) {
  const { joinCode } = matchedData(req, { locations: ['params'] });
  const session = await sessionsService.getByJoinPin(joinCode);
  res.status(200).json(session);
}

async function create(req, res) {
  const values = matchedData(req, { locations: ['body'] });
  const session = await sessionsService.create(values, req.user);
  res.status(201).json(session);
}

async function updateStatus(req, res) {
  const { sessionId, status } = {
    ...matchedData(req, { locations: ['params'] }),
    ...matchedData(req, { locations: ['body'] }),
  };
  const session = await sessionsService.changeStatus(sessionId, status, req.user);
  res.status(200).json(session);
}

async function join(req, res) {
  const { join_code: joinCode, nickname } = matchedData(req, { locations: ['body'] });
  const result = await sessionsService.join({ join_pin: joinCode, nickname }, req.user);
  res.status(result.created ? 201 : 200).json({
    session: result.session,
    player: result.player,
  });
}

module.exports = { list, get, getByJoinCode, create, updateStatus, join };
