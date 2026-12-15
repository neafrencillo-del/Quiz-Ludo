const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');
const gameplayService = require('../services/gameplay.service');

function toJson(session) {
  return {
    id: session.session_id,
    code: session.join_pin,
    set_id: session.set_id,
    host_id: session.host_id,
    status: session.status,
    current_position: session.current_position,
    started_at: session.started_at,
    ended_at: session.ended_at,
    created_at: session.created_at,
  };
}

async function create(req, res) {
  const { set_id } = matchedData(req, { locations: ['body'] });
  const session = await sessionService.create(set_id, req.user);
  res.status(201).json(toJson(session));
}

async function get(req, res) {
  const { code } = matchedData(req);
  const session = await sessionService.get(code);
  res.status(200).json(toJson(session));
}

async function changeStatus(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const session = await sessionService.change(code, changes, req.user);
  res.status(200).json(toJson(session));
}

// NEVER includes is_correct.
async function currentQuestion(req, res) {
  const { code } = matchedData(req);
  const { session, question, total } = await gameplayService.getCurrentQuestion(code, req.user);
  res.status(200).json({
    position: session.current_position,
    total,
    question_started_at: session.question_started_at,
    time_limit_seconds: question.time_limit_seconds,
    question: {
      id: question.question_id,
      question_text: question.question_text,
      choices: question.choices.map((c) => ({ id: c.choice_id, choice_text: c.choice_text })),
    },
  });
}

async function answer(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const body = matchedData(req, { locations: ['body'] });
  const result = await gameplayService.submitAnswer(code, body, req.user);
  res.status(201).json(result);
}

async function leaderboard(req, res) {
  const { code, limit = 10 } = matchedData(req);
  const rows = await gameplayService.leaderboard(code, limit);
  res.status(200).json({ data: rows });
}

module.exports = { create, get, changeStatus, currentQuestion, answer, leaderboard };
