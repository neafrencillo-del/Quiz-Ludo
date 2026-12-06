const userRepository = require('../repositories/user.repository');
const { notFound, conflict } = require('../errors/app-error');

function list() {
  return userRepository.findAll();
}

async function changeRole(actor, userId, role) {
  // An admin who demotes themselves could leave the system with no admin.
  if (actor.user_id === userId) {
    throw conflict('CANNOT_CHANGE_OWN_ROLE', 'You cannot change your own role.');
  }
  const user = await userRepository.findById(userId);
  if (!user) throw notFound('USER_NOT_FOUND', 'No account has that ID.');
  return userRepository.update(user, { role });
}

module.exports = { list, changeRole };