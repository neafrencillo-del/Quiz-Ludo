const { matchedData } = require('express-validator');
const gameplayService = require('../services/gameplay.service');

async function getCurrentQuestion(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const data = await gameplayService.getCurrentQuestion(code);
  res.status(200).json(data);
}

async function submitAnswer(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { question_id, choice_id } = matchedData(req, { locations: ['body'] });
  const result = await gameplayService.submitAnswer(code, req.user, { question_id, choice_id });
  res.status(201).json(result);
}

async function getLeaderboard(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { limit } = matchedData(req, { locations: ['query'], includeOptionals: true });
  const result = await gameplayService.getLeaderboard(code, { limit });
  res.status(200).json(result);
}

module.exports = {
  getCurrentQuestion,
  submitAnswer,
  getLeaderboard,
};