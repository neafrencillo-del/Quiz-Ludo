'use strict';

const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

const choices = [{ choice_text: 'Right', is_correct: true }, { choice_text: 'Wrong', is_correct: false }];

describe('Question bank', () => {
  let host;
  let otherHost;
  let setId;

  beforeAll(async () => {
    host = await bearer('HOST-001');
    otherHost = await bearer('HOST-002');
    const res = await request(app).post('/api/v1/question-sets').set('Authorization', host)
      .send({ title: `Jest set ${Date.now()}`, subject: 'Testing' });
    setId = res.body.id;
  });

  afterAll(() => sequelize.close());

  it('lists sets with the paging envelope', async () => {
    const res = await request(app).get('/api/v1/question-sets?page=1&limit=5').set('Authorization', host);
    expect(res.status).toBe(200);
    expect(res.body.meta).toMatchObject({ page: 1, limit: 5 });
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('an empty search is still 200 with an empty list', async () => {
    const res = await request(app).get('/api/v1/question-sets?q=zzzzqqqq').set('Authorization', host);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('a sort column that is not on the list is 400', async () => {
    const res = await request(app).get('/api/v1/question-sets?sort=password_hash').set('Authorization', host);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  it('no token is 401', async () => {
    const res = await request(app).get('/api/v1/question-sets');
    expect(res.status).toBe(401);
  });

  it('a question with two choices is created with position 1', async () => {
    const res = await request(app).post(`/api/v1/question-sets/${setId}/questions`).set('Authorization', host)
      .send({ question_text: 'Which one?', choices });
    expect(res.status).toBe(201);
    expect(res.body.position).toBe(1);
    expect(res.body.choices).toHaveLength(2);
  });

  it('two correct choices is 400 EXACTLY_ONE_CORRECT', async () => {
    const res = await request(app).post(`/api/v1/question-sets/${setId}/questions`).set('Authorization', host)
      .send({ question_text: 'Two?', choices: [{ choice_text: 'A', is_correct: true }, { choice_text: 'B', is_correct: true }] });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EXACTLY_ONE_CORRECT');
  });

  it("another host cannot add a question: 403", async () => {
    const res = await request(app).post(`/api/v1/question-sets/${setId}/questions`).set('Authorization', otherHost)
      .send({ question_text: 'Mine now?', choices });
    expect(res.status).toBe(403);
  });

  it('?include=questions shows the questions to the owner, with is_correct', async () => {
    const res = await request(app).get(`/api/v1/question-sets/${setId}?include=questions`).set('Authorization', host);
    expect(res.status).toBe(200);
    expect(res.body.questions[0].choices[0]).toHaveProperty('is_correct');
  });

  it('an unknown set is 404', async () => {
    const res = await request(app).get('/api/v1/question-sets/999999').set('Authorization', host);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('QUESTION_SET_NOT_FOUND');
  });

  it('a text file as cover is 400 INVALID_FILE_TYPE', async () => {
    const res = await request(app).put(`/api/v1/question-sets/${setId}/cover`).set('Authorization', host)
      .attach('cover', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_FILE_TYPE');
  });
});
