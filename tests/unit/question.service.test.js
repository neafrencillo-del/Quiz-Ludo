'use strict';

jest.mock('../../src/repositories/question.repository');
jest.mock('../../src/repositories/question-set.repository');

const questionRepository = require('../../src/repositories/question.repository');
const questionSetRepository = require('../../src/repositories/question-set.repository');
const questionService = require('../../src/services/question.service');

const choice = (is_correct) => ({ choice_text: 'x', is_correct });

describe('question rules', () => {
  beforeEach(() => jest.resetAllMocks());

  it('accepts exactly one correct choice', () => {
    expect(() => questionService.assertOneCorrect([choice(true), choice(false)])).not.toThrow();
  });

  it('refuses two correct choices with 400', () => {
    expect.assertions(2);
    try {
      questionService.assertOneCorrect([choice(true), choice(true), choice(false)]);
    } catch (error) {
      expect(error.status).toBe(400);
      expect(error.code).toBe('EXACTLY_ONE_CORRECT');
    }
  });

  it('refuses no correct choice with 400', () => {
    expect(() => questionService.assertOneCorrect([choice(false), choice(false)])).toThrow(/exactly one/);
  });

  it('refuses a stranger: 403, and nothing is saved', async () => {
    questionSetRepository.findById.mockResolvedValue({ set_id: 1, host_id: 7 });
    await expect(
      questionService.create(1, { question_text: 'Q?' }, [choice(true), choice(false)], { user_id: 8, role: 'HOST' })
    ).rejects.toMatchObject({ status: 403 });
    expect(questionRepository.createWithChoices).not.toHaveBeenCalled();
  });

  it('refuses a set already used by a game: 409', async () => {
    questionSetRepository.findById.mockResolvedValue({ set_id: 1, host_id: 7 });
    questionSetRepository.isUsedByGame.mockResolvedValue(true);
    await expect(
      questionService.create(1, { question_text: 'Q?' }, [choice(true), choice(false)], { user_id: 7, role: 'HOST' })
    ).rejects.toMatchObject({ status: 409, code: 'QUESTION_SET_IN_USE' });
    expect(questionRepository.createWithChoices).not.toHaveBeenCalled();
  });
});
