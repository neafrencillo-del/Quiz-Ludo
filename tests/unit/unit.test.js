'use strict';

jest.mock('../../src/models', () => ({
  sequelize: {
    getDialect: jest.fn(() => 'postgres'),
    getQueryInterface: jest.fn(),
    query: jest.fn(),
  },
}));

const { sequelize } = require('../../src/models');
const resultsRepo = require('../../src/repositories/results.repository');

const fullSchema = {
  session_id: {},
  session_code: {},
  code: {},
  status: {},
  state: {},
  ended_at: {},
  finished_at: {},
  completed_at: {},
  player_id: {},
  user_id: {},
  score: {},
  points: {},
  completed: {},
  is_completed: {},
  school_id: {},
  student_number: {},
  nickname: {},
  username: {},
  full_name: {},
  email: {},
};

describe('Results repository unit logic with jest.mock', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    sequelize.getDialect.mockReturnValue('postgres');
  });

  it('returns an empty array when required tables have no columns', async () => {
    sequelize.getQueryInterface.mockReturnValue({
      describeTable: jest.fn(async () => ({})),
    });
    sequelize.query.mockResolvedValue([]);

    const rows = await resultsRepo.findFinishedGamePlayers();
    expect(Array.isArray(rows)).toBe(true);
    expect(rows).toEqual([]);
    expect(sequelize.getQueryInterface).toHaveBeenCalled();
  });

  it('returns finished game rows when tables and columns are present', async () => {
    const sampleRows = [
      {
        session_code: '100099',
        ended_at: '2026-12-01T00:00:00.000Z',
        school_id: '2024-0001',
        nickname: 'Player One',
        score: 120,
        completed: true,
      },
    ];

    sequelize.getQueryInterface.mockReturnValue({
      describeTable: jest.fn(async () => fullSchema),
    });
    sequelize.query.mockResolvedValue(sampleRows);

    const rows = await resultsRepo.findFinishedGamePlayers();
    expect(Array.isArray(rows)).toBe(true);
    expect(rows).toEqual(sampleRows);
  });

  it('accepts a valid Date since argument without throwing', async () => {
    sequelize.getQueryInterface.mockReturnValue({
      describeTable: jest.fn(async () => fullSchema),
    });
    sequelize.query.mockResolvedValue([]);

    const since = new Date('2026-12-01T00:00:00.000Z');
    const rows = await resultsRepo.findFinishedGamePlayers(since);
    expect(Array.isArray(rows)).toBe(true);
  });

  it('handles non-Date since values safely', async () => {
    sequelize.getQueryInterface.mockReturnValue({
      describeTable: jest.fn(async () => fullSchema),
    });
    sequelize.query.mockResolvedValue([]);

    const rows = await resultsRepo.findFinishedGamePlayers('invalid-date');
    expect(Array.isArray(rows)).toBe(true);
  });

  it('supports fallback column names when optional columns are absent', async () => {
    sequelize.getQueryInterface.mockReturnValue({
      describeTable: jest.fn(async (table) => {
        if (table === 'sessions') return { session_id: {}, code: {}, finished_at: {} };
        if (table === 'session_players') return { player_id: {}, session_id: {}, user_id: {}, status: {} };
        if (table === 'users') return { user_id: {}, full_name: {}, email: {} };
        return {};
      }),
    });
    sequelize.query.mockResolvedValue([]);

    const rows = await resultsRepo.findFinishedGamePlayers();
    expect(Array.isArray(rows)).toBe(true);
  });

  it('handles describeTable errors by returning empty rows safely', async () => {
    sequelize.getQueryInterface.mockReturnValue({
      describeTable: jest.fn(async () => {
        throw new Error('DB unavailable');
      }),
    });

    const rows = await resultsRepo.findFinishedGamePlayers();
    expect(rows).toEqual([]);
  });

  it('verifies mocked sequelize dialect is postgres', () => {
    expect(sequelize.getDialect()).toBe('postgres');
  });
});