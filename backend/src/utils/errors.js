export class AppError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export const validationError = (fields) =>
  new AppError(400, 'VALIDATION_ERROR', Object.values(fields)[0], { fields });

export const notFound = (message = 'Event unavailable') => new AppError(404, 'NOT_FOUND', message);
