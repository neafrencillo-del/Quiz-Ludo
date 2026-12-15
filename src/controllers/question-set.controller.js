const fs = require('fs');
const path = require('path');
const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const questionService = require('../services/question.service');
const { envelope } = require('../utils/paginate');

// What a client is allowed to see of a question set
function toJson(questionSet) {
  return {
    id: questionSet.set_id,
    title: questionSet.title,
    subject: questionSet.subject,
    is_public: questionSet.is_public,
    host_id: questionSet.host_id,
    picture: questionSet.picture,
    created_at: questionSet.created_at,
  };
}

// is_correct is shown only to the owner (or an admin), never to another host.
function questionToJson(question, showCorrect) {
  return {
    id: question.question_id,
    position: question.position,
    question_text: question.question_text,
    time_limit_seconds: question.time_limit_seconds,
    base_points: question.base_points,
    choices: (question.choices || []).map((choice) => ({
      id: choice.choice_id,
      position: choice.position,
      choice_text: choice.choice_text,
      ...(showCorrect ? { is_correct: choice.is_correct } : {}),
    })),
  };
}

async function list(req, res) {
  const query = matchedData(req, { locations: ['query'] });
  const { rows, count } = await questionSetService.list(query, req.user);
  res.status(200).json(envelope(rows.map(toJson), count, query));
}

async function get(req, res) {
  const { id, include } = matchedData(req);
  const { questionSet, owner } = await questionSetService.get(id, req.user, { includeQuestions: include === 'questions' });
  const body = toJson(questionSet);
  if (include === 'questions') body.questions = (questionSet.questions || []).map((q) => questionToJson(q, owner));
  res.status(200).json(body);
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

// ---- questions of a set
const pickChoices = (choices) => choices.map((c) => ({ choice_text: String(c.choice_text).trim(), is_correct: c.is_correct }));

async function listQuestions(req, res) {
  const { id, ...query } = matchedData(req);
  const { rows, count, owner } = await questionService.listForSet(id, query, req.user);
  res.status(200).json(envelope(rows.map((q) => questionToJson(q, owner)), count, query));
}

async function createQuestion(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'], includeOptionals: false });
  const { question_text, time_limit_seconds, base_points } = data;
  const fields = { question_text, ...(time_limit_seconds && { time_limit_seconds }), ...(base_points && { base_points }) };
  const question = await questionService.create(id, fields, pickChoices(req.body.choices), req.user);
  res.status(201).json(questionToJson(question, true));
}

async function updateQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  const body = matchedData(req, { locations: ['body'] });
  const changes = {};
  ['question_text', 'time_limit_seconds', 'base_points'].forEach((key) => {
    if (body[key] !== undefined) changes[key] = body[key];
  });
  const choices = req.body.choices ? pickChoices(req.body.choices) : undefined;
  const question = await questionService.update(id, questionId, changes, choices, req.user);
  res.status(200).json(questionToJson(question, true));
}

async function removeQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  await questionService.remove(id, questionId, req.user);
  res.status(204).end();
}

// ---- cover picture (the file is already saved by upload-cover.js)
async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const { questionSet, previous } = await questionSetService.setPicture(id, `/uploads/covers/${req.file.filename}`, req.user);
  if (previous) {
    fs.unlink(path.join(__dirname, '..', '..', previous), () => {});   // forget the old picture; ignore errors
  }
  res.status(200).json(toJson(questionSet));
}

module.exports = {
  list, get, create, update, remove,
  listQuestions, createQuestion, updateQuestion, removeQuestion, uploadCover,
};
