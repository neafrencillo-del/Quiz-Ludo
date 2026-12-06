// Business rules for accounts. No req or res here: the controller handles HTTP.
const userRepository = require('../repositories/user.repository');
const passwords = require('../security/password');
const token = require('../security/token');
const { unauthorized } = require('../errors/app-error');

// A new account is ALWAYS a PLAYER, whatever the client asked for.
async function register({ school_id, full_name, email, password }) {
  const password_hash = await passwords.hash(password);
  return userRepository.create({ school_id, full_name, email, password_hash, role: 'PLAYER' });
}

async function login({ school_id, password }) {
  const user = await userRepository.findForLogin(school_id);

  // Runs the bcrypt comparison even when the account does not exist (dummy hash),
  // so a wrong password and an unknown school ID take the same time and look the same.
  const ok = await passwords.matches(password, user ? user.password_hash : null);
  if (!ok) throw unauthorized('The school ID or password is wrong.', 'INVALID_CREDENTIALS');

  const jwt = token.issue(user);
  const { iat, exp } = token.verify(jwt);   // expires_in in seconds, read from the token itself
  return { token: jwt, token_type: 'Bearer', expires_in: exp - iat, user };
}

module.exports = { register, login };