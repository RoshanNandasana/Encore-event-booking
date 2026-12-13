import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/errors.js';
import { presentUser } from '../utils/presenters.js';

const SALT_ROUNDS = env.nodeEnv === 'test' ? 4 : 12;
const DECOY_HASH = bcrypt.hashSync('decoy-password', SALT_ROUNDS);

const issueSession = (user) => ({
  token: jwt.sign({ sub: String(user._id) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn, algorithm: 'HS256' }),
  user: presentUser(user)
});

const emailTaken = () =>
  new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists', {
    fields: { email: 'This email is already registered' }
  });

export async function register({ name, email, password }) {
  if (await User.exists({ email })) throw emailTaken();
  try {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    return issueSession(await User.create({ name, email, passwordHash, role: 'user' }));
  } catch (error) {
    if (error.code === 11000) throw emailTaken();
    throw error;
  }
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DECOY_HASH);
  if (!user || !matches) throw new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
  return issueSession(user);
}
