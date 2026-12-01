import { describe, it, expect } from 'vitest';
import { validateLogin, validateRegister } from '../utils/validation';

const validRegister = {
  name: 'Ana Silva',
  email: 'ana@example.com',
  password: 'secret123',
  confirmPassword: 'secret123',
  role: 'fan',
};

describe('validateLogin', () => {
  it('accepts a valid email and password', () => {
    expect(validateLogin({ email: 'a@b.com', password: 'x' })).toEqual({});
  });

  it('requires email and password', () => {
    const errors = validateLogin({ email: '  ', password: '' });
    expect(errors.email).toBe('Email is required');
    expect(errors.password).toBe('Password is required');
  });

  it('rejects malformed emails', () => {
    expect(validateLogin({ email: 'nope', password: 'x' }).email).toBe(
      'Enter a valid email address'
    );
    expect(validateLogin({ email: 'a@b.c1', password: 'x' }).email).toBeTruthy();
  });

  it('flags common TLD typos', () => {
    const errors = validateLogin({ email: 'a@b.con', password: 'x' });
    expect(errors.email).toMatch(/looks like a typo/);
  });
});

describe('validateRegister', () => {
  it('accepts valid input', () => {
    expect(validateRegister(validRegister)).toEqual({});
  });

  it('validates name length and characters', () => {
    expect(validateRegister({ ...validRegister, name: '' }).name).toBe('Name is required');
    expect(validateRegister({ ...validRegister, name: 'A' }).name).toMatch(/at least 2/);
    expect(validateRegister({ ...validRegister, name: 'A'.repeat(51) }).name).toMatch(/50/);
    expect(validateRegister({ ...validRegister, name: '<b>Ana</b>' }).name).toMatch(/< or >/);
  });

  it('validates password rules', () => {
    expect(validateRegister({ ...validRegister, password: '' }).password).toBe(
      'Password is required'
    );
    expect(validateRegister({ ...validRegister, password: 'short1' }).password).toMatch(
      /at least 8/
    );
    expect(validateRegister({ ...validRegister, password: 'onlyletters' }).password).toMatch(
      /letter and a number/
    );
    expect(validateRegister({ ...validRegister, password: '12345678' }).password).toMatch(
      /letter and a number/
    );
  });

  it('validates password confirmation', () => {
    expect(validateRegister({ ...validRegister, confirmPassword: '' }).confirmPassword).toMatch(
      /confirm/
    );
    expect(
      validateRegister({ ...validRegister, confirmPassword: 'different1' }).confirmPassword
    ).toBe('Passwords do not match');
  });

  it('rejects self-assigned admin and unknown roles', () => {
    expect(validateRegister({ ...validRegister, role: 'admin' }).role).toBeTruthy();
    expect(validateRegister({ ...validRegister, role: '' }).role).toBeTruthy();
    expect(validateRegister({ ...validRegister, role: 'coach' })).toEqual({});
  });
});
