'use strict';

jest.mock('../../src/repositories/session.repository');
jest.mock('../../src/repositories/question.repository');
jest.mock('../../src/repositories/player.repository');
jest.mock('../../src/repositories/answer.repository');

const sessionRepository = require('../../src/repositories/session.repository');
const questionRepository = require('../../src/repositories/question.repository');
const playerRepository = require('../../src/repositories/player.repository');
const answerRepository = require('../../src/repositories/answer.repository');
const gameplay = require('../../src/services/gameplay.service');

const running = {
  session_id: 1, set_id: 1, host_id: 7, status: 'RUNNING', current_position: 1,
  question_started_at: new Date(Date.now() - 5000),
};
const question = {
  question_id: 11, time_limit_seconds: 20, base_points: 1000,
  choices: [{ choice_id: 101, is_correct: true }, { choice_id: 102, is_correct: false }],
};
const user = { user_id: 3, role: 'PLAYER' };

describe('submitAnswer', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    sessionRepository.findByCode.mockResolvedValue({ ...running });
    questionRepository.findByPosition.mockResolvedValue(question);
  });

  it('refuses a game that is not running: 409', async () => {
    sessionRepository.findByCode.mockResolvedValue({ ...running, status: 'LOBBY' });
    await expect(gameplay.submitAnswer('123456', { question_id: 11, choice_id: 101 }, user))
      .rejects.toMatchObject({ status: 409, code: 'SESSION_NOT_RUNNING' });
    expect(answerRepository.create).not.toHaveBeenCalled();
  });

  it('refuses a caller who is not seated: 403, nothing saved', async () => {
    playerRepository.findSeat.mockResolvedValue(null);
    await expect(gameplay.submitAnswer('123456', { question_id: 11, choice_id: 101 }, user))
      .rejects.toMatchObject({ status: 403 });
    expect(answerRepository.create).not.toHaveBeenCalled();
  });

  it('refuses another question than the current one: 409', async () => {
    playerRepository.findSeat.mockResolvedValue({ player_id: 5 });
    await expect(gameplay.submitAnswer('123456', { question_id: 99, choice_id: 101 }, user))
      .rejects.toMatchObject({ status: 409, code: 'NOT_CURRENT_QUESTION' });
    expect(answerRepository.create).not.toHaveBeenCalled();
  });

  it('refuses a choice of another question: 400', async () => {
    playerRepository.findSeat.mockResolvedValue({ player_id: 5 });
    await expect(gameplay.submitAnswer('123456', { question_id: 11, choice_id: 555 }, user))
      .rejects.toMatchObject({ status: 400, code: 'CHOICE_NOT_IN_QUESTION' });
    expect(answerRepository.create).not.toHaveBeenCalled();
  });

  it('measures the time itself and awards points for a correct answer', async () => {
    const seat = { player_id: 5, score: 0, reload: jest.fn(async function reload() { this.score = 900; }) };
    playerRepository.findSeat.mockResolvedValue(seat);
    sessionRepository.transaction.mockImplementation(async (work) => work({}));
    const result = await gameplay.submitAnswer('123456', { question_id: 11, choice_id: 101 }, user);
    expect(result.correct).toBe(true);
    expect(result.points).toBeGreaterThan(0);
    expect(result.elapsed_ms).toBeGreaterThanOrEqual(5000);
    expect(playerRepository.addScore).toHaveBeenCalledTimes(1);
    expect(result.score).toBe(900);
  });

  it('gives 0 points and does not add to the score for a wrong answer', async () => {
    const seat = { player_id: 5, score: 0, reload: jest.fn() };
    playerRepository.findSeat.mockResolvedValue(seat);
    sessionRepository.transaction.mockImplementation(async (work) => work({}));
    const result = await gameplay.submitAnswer('123456', { question_id: 11, choice_id: 102 }, user);
    expect(result.points).toBe(0);
    expect(playerRepository.addScore).not.toHaveBeenCalled();
  });
});

describe('leaderboard', () => {
  it('shares a rank between equal scores', async () => {
    jest.resetAllMocks();
    sessionRepository.findByCode.mockResolvedValue({ ...running });
    playerRepository.leaderboard.mockResolvedValue([
      { player_id: 1, nickname: 'A', score: '900' },
      { player_id: 2, nickname: 'B', score: '500' },
      { player_id: 3, nickname: 'C', score: '500' },
      { player_id: 4, nickname: 'D', score: '100' },
    ]);
    const rows = await gameplay.leaderboard('123456', 10);
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 2, 4]);
  });
});
