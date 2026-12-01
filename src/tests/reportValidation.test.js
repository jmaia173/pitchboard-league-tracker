import { describe, it, expect } from 'vitest';
import { validateReport } from '../utils/reportValidation';

const valid = { gameId: '18', homeScore: '2', awayScore: '1', notes: '' };

describe('validateReport', () => {
  it('accepts valid input, including 0 scores', () => {
    expect(validateReport(valid)).toEqual({});
    expect(validateReport({ ...valid, homeScore: '0', awayScore: '0' })).toEqual({});
  });

  it('requires a game', () => {
    expect(validateReport({ ...valid, gameId: '' }).gameId).toBe('Choose a game');
  });

  it('requires both scores', () => {
    const errors = validateReport({ ...valid, homeScore: '', awayScore: '' });
    expect(errors.homeScore).toBe('Home score is required');
    expect(errors.awayScore).toBe('Away score is required');
  });

  it('rejects negative, decimal, non-numeric and oversized scores', () => {
    for (const bad of ['-1', '1.5', 'abc', '1000', '1e2']) {
      expect(validateReport({ ...valid, homeScore: bad }).homeScore).toMatch(/whole number/);
    }
  });

  it('limits notes to 500 characters', () => {
    expect(validateReport({ ...valid, notes: 'x'.repeat(500) })).toEqual({});
    expect(validateReport({ ...valid, notes: 'x'.repeat(501) }).notes).toMatch(/500/);
  });
});
