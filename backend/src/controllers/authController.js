import * as authService from '../services/authService.js';
import { presentUser } from '../utils/presenters.js';
import { validateLogin, validateRegistration } from '../validators/authValidator.js';

export const register = async (req, res) => {
  res.status(201).json(await authService.register(validateRegistration(req.body)));
};

export const login = async (req, res) => {
  res.json(await authService.login(validateLogin(req.body)));
};

export const me = async (req, res) => {
  res.json({ user: presentUser(req.user) });
};
