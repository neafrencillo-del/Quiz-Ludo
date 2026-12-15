'use strict';

const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

const api = (method, path, token, body) => {
  let r = request(app)[method](`/api/v1${path}`);
  if (token) r = r.set('Authorization', token);
  return body ? r.send(body) : r;
};

describe('Playing a game', () => {
  let host;
  let ana;
  let code;
  let q1;
  let q2;

  beforeAll(async () => {
    host = await bearer('HOST-001');
    // Two fresh player accounts, so a test run can be repeated.
    const n = Math.floor(1000 + Math.random() * 8999);
    for (const [i, name] of [[1, 'Jest Ana'], [2, 'Jest Ben']]) {
      await request(app).post('/api/v1/auth/register').send({
        school_id: `2094-${n}`.replace(/\d$/, String(i)), full_name: name, email: `jest${n}${i}@example.com`, password: 'Password123',
      });
    }
    const login = await request(app).post('/api/v1/auth/login').send({ school_id: `2094-${n}`.replace(/\d$/, '1'), password: 'Password123' });
    ana = `Bearer ${login.body.token}`;

    const set = await api('post', '/question-sets', host, { title: `Game set ${Date.now()}` });
    q1 = (await api('post', `/question-sets/${set.body.id}/questions`, host, { question_text: 'Q one?', choices: [{ choice_text: 'Yes', is_correct: true }, { choice_text: 'No', is_correct: false }] })).body;
    q2 = (await api('post', `/question-sets/${set.body.id}/questions`, host, { question_text: 'Q two?', choices: [{ choice_text: 'Yes', is_correct: true }, { choice_text: 'No', is_correct: false }] })).body;
    code = (await api('post', '/sessions', host, { set_id: set.body.id })).body.code;
    await api('post', `/sessions/${code}/players`, ana, { nickname: 'Ana' });
  });

  afterAll(() => sequelize.close());

  const right = (q) => q.choices.find((c) => c.is_correct).id;
  const wrong = (q) => q.choices.find((c) => !c.is_correct).id;

  it('an answer before the start is 409 SESSION_NOT_RUNNING', async () => {
    const res = await api('post', `/sessions/${code}/answers`, ana, { question_id: q1.id, choice_id: right(q1) });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SESSION_NOT_RUNNING');
  });

  it('a player cannot start the game: 403', async () => {
    const res = await api('patch', `/sessions/${code}`, ana, { status: 'RUNNING' });
    expect(res.status).toBe(403);
  });

  it('the host starts the game at question 1', async () => {
    const res = await api('patch', `/sessions/${code}`, host, { status: 'RUNNING' });
    expect(res.status).toBe(200);
    expect(res.body.current_position).toBe(1);
  });

  it('the question never shows is_correct', async () => {
    const res = await api('get', `/sessions/${code}/question`, ana);
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).not.toMatch(/is_correct/);
  });

  it('a correct answer earns points, a second answer is 409 ALREADY_ANSWERED', async () => {
    const first = await api('post', `/sessions/${code}/answers`, ana, { question_id: q1.id, choice_id: right(q1) });
    expect(first.status).toBe(201);
    expect(first.body.points).toBeGreaterThan(0);
    const second = await api('post', `/sessions/${code}/answers`, ana, { question_id: q1.id, choice_id: right(q1) });
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('ALREADY_ANSWERED');
  });

  it('an answer for another question is 409 NOT_CURRENT_QUESTION', async () => {
    const res = await api('post', `/sessions/${code}/answers`, ana, { question_id: q2.id, choice_id: right(q2) });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('NOT_CURRENT_QUESTION');
  });

  it('a choice of another question is 400', async () => {
    const res = await api('post', `/sessions/${code}/answers`, ana, { question_id: q1.id, choice_id: wrong(q2) });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('CHOICE_NOT_IN_QUESTION');
  });

  it('skipping a question is 409 NOT_NEXT_QUESTION', async () => {
    const res = await api('patch', `/sessions/${code}`, host, { current_position: 3 });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('NOT_NEXT_QUESTION');
  });

  it('the host moves on, the player answers, then nothing is left: NO_MORE_QUESTIONS', async () => {
    expect((await api('patch', `/sessions/${code}`, host, { current_position: 2 })).status).toBe(200);
    expect((await api('post', `/sessions/${code}/answers`, ana, { question_id: q2.id, choice_id: wrong(q2) })).body.points).toBe(0);
    const res = await api('patch', `/sessions/${code}`, host, { current_position: 3 });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('NO_MORE_QUESTIONS');
  });

  it('the leaderboard ranks the player first', async () => {
    const res = await api('get', `/sessions/${code}/leaderboard?limit=10`, ana);
    expect(res.status).toBe(200);
    expect(res.body.data[0]).toMatchObject({ rank: 1, nickname: 'Ana' });
  });

  it('closing the game lists it in /results with the player completed', async () => {
    const closed = await api('patch', `/sessions/${code}`, host, { status: 'CLOSED' });
    expect(closed.status).toBe(200);
    const res = await request(app).get('/api/v1/results').set('X-Hub-Key', process.env.HUB_API_KEY);
    const game = res.body.results.find((g) => g.session_code === code);
    expect(game).toBeDefined();
    expect(game.players.some((p) => p.completed)).toBe(true);
  });
});
