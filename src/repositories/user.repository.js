const { User } = require('../models');

function findBySchoolId(schoolId) {
  return User.findOne({ where: { school_id: schoolId } });
}

function lockById(userId, transaction) {
  return User.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
}

module.exports = { findBySchoolId, lockById };
