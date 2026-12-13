import { AppError } from '../utils/errors.js';

export const routeNotFound = (req, res, next) => next(new AppError(404, 'NOT_FOUND', 'Route not found'));

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { code: error.code, message: error.message, ...error.extra } });
  }
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'The request body is invalid' } });
  }
  console.error(error);
  return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Something went wrong on our side' } });
}
