import { Router, Response, NextFunction } from 'express';
import BadRequestError from '../../common/errors/BadRequestError';
import authMiddleware from '../../common/middlewares/authMiddleware';
import { AppRequest } from '../../common/types/AppRequest';
import { sendSuccess } from '../../common/utils/response';
import { asBody, newPassword, requiredString } from '../../common/utils/validation';
import { javaClient } from '../../services/JavaClient';
import { AuthRepository } from './AuthRepository';
import AuthService from './AuthService';

const authService = new AuthService(new AuthRepository());
const authRouter = Router();

// Admins and users both sign in here; the roles in the response tell them apart.
authRouter.post('/login', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    const body = asBody(req.body);
    const email = requiredString(body, 'email', 150);
    if (typeof body.password !== 'string' || !body.password) {
      throw new BadRequestError('password is required');
    }
    const result = await authService.login({ email, password: body.password });
    return sendSuccess(req, res, result, 200, 'Login successful');
  } catch (err) {
    return next(err);
  }
});

authRouter.get('/me', authMiddleware, (req: AppRequest, res: Response) => {
  const { user_id, full_name, email, roles } = req.user!;
  return sendSuccess(req, res, { user_id, full_name, email, roles }, 200, 'Current user');
});

authRouter.post(
  '/change-password',
  authMiddleware,
  async (req: AppRequest, res: Response, next: NextFunction) => {
    try {
      const body = asBody(req.body);
      if (typeof body.old_password !== 'string' || !body.old_password) {
        throw new BadRequestError('old_password is required');
      }
      await javaClient.post<void>(req, '/internal/auth/change-password', {
        // Always the signed-in user, never an id from the request body.
        userId: req.user!.user_id,
        oldPassword: body.old_password,
        newPassword: newPassword(body, 'new_password'),
      });
      return sendSuccess(req, res, null, 200, 'Password changed');
    } catch (err) {
      return next(err);
    }
  },
);

export default authRouter;
