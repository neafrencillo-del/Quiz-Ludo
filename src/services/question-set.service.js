const questionSetRepository = require('../repositories/question-set.repository');
const { notFound, forbidden, conflict } = require('../errors/app-error');

async function findOrFail(id) {
  const questionSet = await questionSetRepository.findById(id);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  return questionSet;
}

function isOwner(questionSet, user) {
  return questionSet.host_id === user.user_id || user.role === 'ADMIN';
}

// A host sees their own sets; an admin sees all.
function list(query, user) {
  return questionSetRepository.findPage({ ...query, hostId: user.role === 'ADMIN' ? null : user.user_id });
}

// Readable by the owner, an admin, or anyone when the set is public.
async function assertReadable(questionSet, user) {
  if (!isOwner(questionSet, user) && !questionSet.is_public) {
    throw forbidden('This question set belongs to another host.');
  }
}

async function get(id, user, { includeQuestions = false } = {}) {
  const questionSet = includeQuestions
    ? await questionSetRepository.findByIdWithQuestions(id)
    : await questionSetRepository.findById(id);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  await assertReadable(questionSet, user);
  return { questionSet, owner: isOwner(questionSet, user) };
}

async function create(data, user) {
  return questionSetRepository.create({ ...data, host_id: user.user_id });
}

async function assertEditable(questionSet, user) {
  if (!isOwner(questionSet, user)) throw forbidden('This question set belongs to another host.');
  if (await questionSetRepository.isUsedByGame(questionSet.set_id)) {
    throw conflict('QUESTION_SET_IN_USE', 'A game was already played with this question set, so it can no longer be changed.');
  }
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

// Checked BEFORE the upload is read, so a stranger's file is never written to disk.
async function assertOwnedBy(id, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) throw forbidden('This question set belongs to another host.');
  return questionSet;
}

async function setPicture(id, picture, user) {
  const questionSet = await assertOwnedBy(id, user);
  const previous = questionSet.picture;
  await questionSetRepository.update(questionSet, { picture });
  return { questionSet, previous };
}

module.exports = { findOrFail, list, get, create, update, remove, assertEditable, assertOwnedBy, setPicture };
