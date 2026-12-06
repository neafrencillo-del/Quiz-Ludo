// What the Library Game Hub shows about YOUR game (Hub Contract rule 1).
const pkg = require('../../package.json');

module.exports = {
  slug: 'quiz-ludo',
  name: 'Quiz Ludo',
  team: 'Group 10',
  developer: 'neafrencillo-del',
  description: 'A quiz race and board game for 1 to 4 players, hosted by a teacher or librarian.',
  min_players: 1,
  max_players: 4,
  version: pkg.version,
};