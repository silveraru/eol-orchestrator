import { Response, NextFunction } from 'express';
import { verifyJwt } from '../utils/jwt';
import UnauthorizedError from '../errors/UnauthorizedError';
import { AppRequest } from '../types/AppRequest';

function authMiddleware(req: AppRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid Authorization header');
  }
  try {
    req.user = verifyJwt(header.substring('Bearer '.length));
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
  next();
}

export default authMiddleware;
