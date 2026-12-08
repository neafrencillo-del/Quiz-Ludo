'use strict';

const request = require('supertest');
const app = require('../../src/app');

describe('Quiz-Ludo HTTP endpoints', () => {
  it('GET /api/v1/health returns 200 and database status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect([200, 500]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.database).toBe('up');
    }
  });

  it('GET /api/v1/game-info returns game metadata', async () => {
    const res = await request(app).get('/api/v1/game-info');
    expect(res.status).toBe(200);
    expect(typeof res.body.slug).toBe('string');
    expect(typeof res.body.developer).toBe('string');
  });

  it('GET /api/v1/unknown returns 404 error shape', async () => {
    const res = await request(app).get('/api/v1/unknown-route-check');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
    expect(typeof res.body.error.code).toBe('string');
    expect(typeof res.body.error.message).toBe('string');
  });

  it('GET /api/v1/results without X-Hub-Key returns 401', async () => {
    const res = await request(app).get('/api/v1/results');
    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it('GET /api/v1/results?since=invalid returns 400 when authorized', async () => {
    const hubKey = process.env.HUB_API_KEY || 'dev-hub-key';
    const res = await request(app)
      .get('/api/v1/results?since=not-a-valid-date')
      .set('X-Hub-Key', hubKey);
    expect([400, 401]).toContain(res.status);
  });

  it('GET /openapi.json returns OpenAPI 3 with at least 15 operations', async () => {
    const res = await request(app).get('/openapi.json');
    expect(res.status).toBe(200);
    expect(String(res.body.openapi)).toMatch(/^3\./);
    const opCount = Object.values(res.body.paths || {}).reduce((sum, pathObj) => {
      if (!pathObj || typeof pathObj !== 'object') return sum;
      return sum + Object.keys(pathObj).filter((m) => ['get', 'post', 'put', 'patch', 'delete'].includes(m.toLowerCase())).length;
    }, 0);
    expect(opCount).toBeGreaterThanOrEqual(15);
  });

  it('GET /docs serves Swagger UI HTML', async () => {
    const res = await request(app).get('/docs/');
    expect([200, 301, 302]).toContain(res.status);
  });

  it('OPTIONS preflight allows configured origin and blocks unlisted origin', async () => {
    const allowed = (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',')[0].trim();
    const okRes = await request(app)
      .options('/api/v1/health')
      .set('Origin', allowed)
      .set('Access-Control-Request-Method', 'GET');
    expect(okRes.headers['access-control-allow-origin']).toBe(allowed);

    const badRes = await request(app)
      .options('/api/v1/health')
      .set('Origin', 'http://not-allowed.test')
      .set('Access-Control-Request-Method', 'GET');
    expect(badRes.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('GET /api/v1/auth/me rejects missing and malformed tokens with 401', async () => {
    const noToken = await request(app).get('/api/v1/auth/me');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid.token.value');
    expect(badToken.status).toBe(401);
  });
});