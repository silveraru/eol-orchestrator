import { Response, NextFunction } from 'express';
import AppError from '../errors/AppError';
import { buildErrorResponse } from '../utils/response';
import { AppRequest } from '../types/AppRequest';
import logger from '../../config/logger';

// Express recognises an error handler by its four parameters.
function errorMiddleware(err: unknown, req: AppRequest, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    logger.warn(err.message, { correlationId: req.correlationId, status: err.status, code: err.code });
    return res
      .status(err.status)
      .json(buildErrorResponse(req, err.code, err.message, err.details ?? null));
  }

  // Raised by express.json() for a body that is not JSON or is too large.
  const status = (err as { status?: number })?.status;
  if (status === 400 || status === 413) {
    return res.status(status).json(buildErrorResponse(req, 'BAD_REQUEST', 'Malformed request body'));
  }

  logger.error('Unhandled error', {
    correlationId: req.correlationId,
    error: err instanceof Error ? err.stack : String(err),
  });
  return res.status(500).json(buildErrorResponse(req, 'INTERNAL_ERROR', 'Internal server error'));
}

export default errorMiddleware;
