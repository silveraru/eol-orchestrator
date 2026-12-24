import { Request } from 'express';
import { JwtPayload } from '../utils/jwt';

export interface AppRequest extends Request {
  correlationId?: string;
  user?: JwtPayload;
}
