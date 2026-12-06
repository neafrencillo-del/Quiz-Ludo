'use strict';

// TEMPORARY (M1): sessions and session_players do not have the columns the Hub contract
// needs yet (game code, started_at, ended_at, nickname, score, completed).
// They are added in M2 and M3, and the real query is written then.
async function findFinishedGamePlayers(since) { // eslint-disable-line no-unused-vars
  return [];
}

module.exports = { findFinishedGamePlayers };