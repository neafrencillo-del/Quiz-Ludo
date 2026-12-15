'use strict';

const { pointsFor, rankRows } = require('../../src/services/scoring.service');

const question = { base_points: 1000, time_limit_seconds: 20 };

describe('pointsFor (the scoring rule)', () => {
  it('gives full points at 0 ms', () => {
    expect(pointsFor(question, true, 0)).toBe(1000);
  });

  it('gives 750 when correct half-way through the limit', () => {
    expect(pointsFor(question, true, 10000)).toBe(750);
  });

  it('gives half the base points exactly at the limit', () => {
    expect(pointsFor(question, true, 20000)).toBe(500);
  });

  it('gives 0 when 1 ms late', () => {
    expect(pointsFor(question, true, 20001)).toBe(0);
  });

  it('gives 0 for a wrong answer, however fast', () => {
    expect(pointsFor(question, false, 0)).toBe(0);
  });

  it('never gives more than the base points if the clock looks negative', () => {
    expect(pointsFor(question, true, -50)).toBe(1000);
  });
});

describe('rankRows (ties share a rank)', () => {
  it('numbers ties 1, 2, 2, 4', () => {
    const rows = rankRows([{ score: 900 }, { score: 500 }, { score: 500 }, { score: 100 }]);
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 2, 4]);
  });
});
