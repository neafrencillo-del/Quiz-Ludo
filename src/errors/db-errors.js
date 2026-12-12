// Reads the name of the database constraint that an insert, update or delete broke.
// Returns null when the error is not a constraint violation.
const { UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize');

function constraintOf(error) {
  if (error instanceof UniqueConstraintError || error instanceof ForeignKeyConstraintError) {
    return (error.parent && error.parent.constraint) || error.index || 'unknown';
  }
  const parent = error.parent || error.original;
  if (parent && typeof parent.code === 'string' && parent.code.startsWith('23')) {
    return parent.constraint || parent.column || 'unknown';
  }
  return null;
}

module.exports = { constraintOf };
