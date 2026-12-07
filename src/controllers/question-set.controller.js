const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { toJson: questionToJson } = require('./question.controller');
const { envelope } = require('../utils/paginate');

// What a client is allowed to see of a question set
function toJson(questionSet) {
  const json = {
    id: questionSet.set_id,
    title: questionSet.title,
    subject: questionSet.subject,
    is_public: questionSet.is_public,
    host_id: questionSet.host_id,
    cover_url: questionSet.cover ? `/uploads/covers/${questionSet.cover}` : null,
    created_at: questionSet.created_at,
  };
  if (questionSet.questions) json.questions = questionSet.questions.map(questionToJson);
  return json;
}

async function list(req, res) {
  const query = matchedData(req, { locations: ['query'] });
  const { rows, count } = await questionSetService.list(req.user, query);
  res.status(200).json(envelope(rows.map(toJson), count, query));
}

async function get(req, res) {
  const { id, include } = matchedData(req);
  const questionSet = await questionSetService.get(id, req.user, { withQuestions: include === 'questions' });
  res.status(200).json(toJson(questionSet));
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json(toJson(questionSet));
}

async function update(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.update(id, changes, req.user);
  res.status(200).json(toJson(questionSet));
}

async function remove(req, res) {
  const { id } = matchedData(req);
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

// Runs before the upload middleware.
async function assertCanEdit(req, res, next) {
  const { id } = matchedData(req, { locations: ['params'] });
  await questionSetService.assertCanEdit(id, req.user);
  next();
}

async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questionSet = await questionSetService.setCover(id, req.file.filename, req.user);
  res.status(200).json(toJson(questionSet));
}

module.exports = { list, get, create, update, remove, assertCanEdit, uploadCover };