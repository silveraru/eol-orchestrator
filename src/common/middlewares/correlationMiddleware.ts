import { randomUUID } from 'crypto';
import { Response, NextFunction } from 'express';
import { AppRequest } from '../types/AppRequest';

function correlationMiddleware(req: AppRequest, res: Response, next: NextFunction) {
  const header = req.headers['x-correlation-id'];
  // Only accept simple ids, so a caller cannot inject text into the logs.
  req.correlationId =
    typeof header === 'string' && /^[\w.-]{1,64}$/.test(header) ? header : randomUUID();
  res.setHeader('X-Correlation-Id', req.correlationId);
  next();
}

export default correlationMiddleware;
