import { notFound } from '../utils/errors.js';
import { isObjectId } from '../validators/common.js';

export const validateId = (req, res, next, id) => next(isObjectId(id) ? undefined : notFound('Not found'));
