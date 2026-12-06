const { matchedData } = require('express-validator');
const userService = require('../services/user.service');
const { toJson } = require('./auth.controller');

async function list(req, res) {
  const users = await userService.list();
  res.status(200).json({ data: users.map(toJson) });
}

async function changeRole(req, res) {
  const { id, role } = matchedData(req);
  const user = await userService.changeRole(req.user, id, role);
  res.status(200).json({ user: toJson(user) });
}

module.exports = { list, changeRole };