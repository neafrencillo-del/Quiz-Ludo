'use strict';

jest.mock('../../src/repositories/user.repository');

const userRepository = require('../../src/repositories/user.repository');
const authService = require('../../src/services/auth.service');

describe('login failures', () => {
  beforeEach(() => jest.resetAllMocks());

  it('an unknown school ID and a wrong password throw the SAME error', async () => {
    userRepository.findForLogin.mockResolvedValueOnce(null);
    const unknown = await authService.login({ school_id: '2099-0000', password: 'Whatever123' }).catch((e) => e);

    userRepository.findForLogin.mockResolvedValueOnce({ user_id: 1, role: 'PLAYER', password_hash: '$2b$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234' });
    const wrong = await authService.login({ school_id: '2099-0001', password: 'Whatever123' }).catch((e) => e);

    expect(unknown.status).toBe(401);
    expect(wrong.status).toBe(401);
    expect(unknown.code).toBe('INVALID_CREDENTIALS');
    expect(wrong.code).toBe(unknown.code);
    expect(wrong.message).toBe(unknown.message);
  });
});
