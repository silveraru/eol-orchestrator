import { Response, NextFunction } from 'express';
import { AppRequest } from '../types/AppRequest';
import logger from '../../config/logger';

function requestLogger(req: AppRequest, res: Response, next: NextFunction) {
  const start = Date.now();
  const path = req.originalUrl.split('?')[0];
  res.on('finish', () => {
    logger.info(`HTTP ${req.method} ${path} -> ${res.statusCode} (${Date.now() - start} ms)`, {
      correlationId: req.correlationId,
    });
  });
  next();
}

export default requestLogger;
