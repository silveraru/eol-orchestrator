import { Response, NextFunction } from 'express';
import UnauthorizedError from '../errors/UnauthorizedError';
import ForbiddenError from '../errors/ForbiddenError';
import { AppRequest } from '../types/AppRequest';

function requireRoles(...requiredRoles: string[]) {
  return (req: AppRequest, _res: Response, next: NextFunction) => {
    if (!req.user) throw new UnauthorizedError('Authentication required');
    if (!req.user.roles.some((role) => requiredRoles.includes(role))) {
      throw new ForbiddenError('Insufficient permissions');
    }
    next();
  };
}

export default requireRoles;
