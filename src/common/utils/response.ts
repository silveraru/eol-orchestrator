import { Response } from 'express';
import { AppRequest } from '../types/AppRequest';

export function sendSuccess<T>(
  req: AppRequest,
  res: Response,
  data: T,
  statusCode = 200,
  statusMessage = 'SUCCESS',
) {
  return res.status(statusCode).json({
    correlationId: req.correlationId ?? '',
    timestamp: new Date().toISOString(),
    statusCode,
    statusMessage,
    data,
  });
}

export function buildErrorResponse(
  req: AppRequest,
  errorCode: string,
  errorMessage: string,
  data: unknown = null,
) {
  return {
    correlationId: req.correlationId ?? '',
    errorCode,
    errorMessage,
    timestamp: new Date().toISOString(),
    data,
  };
}
