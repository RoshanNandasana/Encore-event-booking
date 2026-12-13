import { validationError } from '../utils/errors.js';
import { text } from './common.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function passwordProblem(password) {
  if (typeof password !== 'string' || !password.trim()) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (Buffer.byteLength(password) > 72) return 'Password is too long';
  if (!/[a-z]/i.test(password) || !/\d/.test(password)) return 'Password needs at least one letter and one number';
  return null;
}

export function validateRegistration(body = {}) {
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const fields = {};

  if (name.length < 2 || name.length > 60) fields.name = 'Name must be 2 to 60 characters';
  if (email.length > 120 || !EMAIL_PATTERN.test(email)) fields.email = 'Enter a valid email address';

  const problem = passwordProblem(body.password);
  if (problem) fields.password = problem;
  if (body.confirmPassword !== undefined && body.confirmPassword !== body.password) {
    fields.confirmPassword = 'Passwords do not match';
  }

  if (Object.keys(fields).length) throw validationError(fields);
  return { name, email, password: body.password };
}

export function validateLogin(body = {}) {
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const fields = {};

  if (!email) fields.email = 'Email is required';
  if (!password) fields.password = 'Password is required';

  if (Object.keys(fields).length) throw validationError(fields);
  return { email, password };
}
