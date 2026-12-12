// What the Library Game Hub shows about YOUR game (Hub Contract, rule 1).
// Lab Step 6: replace every CHANGE_ME value with your own.
const pkg = require('../../package.json');

module.exports = {
  slug: 'quiz-ludo',
  name: 'Quiz Ludo',
  team: 'Group 10 (BSCS 3-1)',
  developer: 'neafrencillo-del',
  description: 'Race across a board by answering library-orientation trivia questions.',
  min_players: 1,               // change to the limits your game is designed for
  max_players: 4,
  version: pkg.version,         // read from package.json, do not edit here
};
