const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const questionSetRepository = require('../repositories/question-set.repository');
const { SORTABLE } = require('../validators/question-set.validator');
const { toOffset } = require('../utils/paginate');
const { notFound, forbidden } = require('../errors/app-error');

async function findOrFail(id, options) {
  const questionSet = await questionSetRepository.findById(id, options);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  return questionSet;
}

function isOwner(questionSet, user) {
  return questionSet.host_id === user.user_id || user.role === 'ADMIN';
}

// A search word is data, not a pattern: % and _ keep their plain meaning.
const escapeLike = (text) => text.replace(/[\\%_]/g, '\\$&');

async function list(user, { q, sort = 'set_id', order = 'asc', page = 1, limit = 10 } = {}) {
  const where = {};
  if (user.role !== 'ADMIN') where.host_id = user.user_id;
  if (q) where.title = { [Op.iLike]: `%${escapeLike(q)}%` };

  // The column name cannot be a bound parameter, so it must come from the allow-list.
  const column = SORTABLE.includes(sort) ? sort : 'set_id';
  const { limit: take, offset } = toOffset({ page, limit });

  return questionSetRepository.findAndCountAll({
    where,
    order: [[column, order.toUpperCase()], ['set_id', 'ASC']],
    limit: take,
    offset,
  });
}

async function get(id, user, options = {}) {
  const questionSet = await findOrFail(id, options);
  if (!isOwner(questionSet, user) && !questionSet.is_public) {
    throw forbidden('This question set belongs to another host.');
  }
  return questionSet;
}

async function create(data, user) {
  return questionSetRepository.create({ ...data, host_id: user.user_id });
}

async function update(id, changes, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) throw forbidden('This question set belongs to another host.');
  return questionSetRepository.update(questionSet, changes);
}

async function remove(id, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) throw forbidden('This question set belongs to another host.');
  await questionSetRepository.remove(questionSet);
}

// Runs BEFORE the upload, so a stranger's file is never written to disk.
async function assertCanEdit(id, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) throw forbidden('This question set belongs to another host.');
}

async function setCover(id, filename, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) throw forbidden('This question set belongs to another host.');
  const previous = questionSet.cover;
  const updated = await questionSetRepository.update(questionSet, { cover: filename });
  if (previous) {
    fs.promises.unlink(path.join(__dirname, '..', '..', 'uploads', 'covers', previous)).catch(() => {});
  }
  return updated;
}

module.exports = { list, get, create, update, remove, assertCanEdit, setCover };