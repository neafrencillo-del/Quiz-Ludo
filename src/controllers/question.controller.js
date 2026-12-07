const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');
const { envelope } = require('../utils/paginate');

function toJson(question) {
  return {
    id: question.question_id,
    set_id: question.set_id,
    position: question.position,
    question_text: question.question_text,
    option_a: question.option_a,
    option_b: question.option_b,
    option_c: question.option_c,
    option_d: question.option_d,
    correct_answer: question.correct_answer,
  };
}

async function list(req, res) {
  const { id, page, limit } = matchedData(req);
  const { rows, count } = await questionService.list(id, req.user, { page, limit });
  res.status(200).json(envelope(rows.map(toJson), count, { page, limit }));
}

async function create(req, res) {
  const { id, ...data } = matchedData(req);
  const question = await questionService.create(id, data, req.user);
  res.status(201).json(toJson(question));
}

async function update(req, res) {
  const { id, questionId, ...changes } = matchedData(req);
  const question = await questionService.update(id, questionId, changes, req.user);
  res.status(200).json(toJson(question));
}

async function remove(req, res) {
  const { id, questionId } = matchedData(req);
  await questionService.remove(id, questionId, req.user);
  res.status(204).end();
}

module.exports = { toJson, list, create, update, remove };