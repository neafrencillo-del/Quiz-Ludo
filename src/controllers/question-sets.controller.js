const { matchedData } = require('express-validator');
const questionSetsService = require('../services/question-sets.service');

async function list(req, res) {
  const questionSets = await questionSetsService.list(req.user);
  res.status(200).json({ question_sets: questionSets.map((set) => set.toJson()) });
}

async function get(req, res) {
  const { setId } = matchedData(req, { locations: ['params'] });
  const questionSet = await questionSetsService.get(setId, req.user);
  res.status(200).json(questionSet.toJson());
}

async function create(req, res) {
  const values = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetsService.create(values, req.user);
  res.status(201).json(questionSet.toJson());
}

async function update(req, res) {
  const { setId } = matchedData(req, { locations: ['params'] });
  const values = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetsService.update(setId, values, req.user);
  res.status(200).json(questionSet.toJson());
}

async function remove(req, res) {
  const { setId } = matchedData(req, { locations: ['params'] });
  await questionSetsService.remove(setId, req.user);
  res.status(204).end();
}

module.exports = { list, get, create, update, remove };
