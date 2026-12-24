import { Router, Response, NextFunction } from 'express';
import { AppRequest } from '../../common/types/AppRequest';
import { sendSuccess } from '../../common/utils/response';
import { positiveInt } from '../../common/utils/validation';
import { UserRepository } from './UserRepository';
import UserService from './UserService';
import { validateCreateUserPayload, validateUpdateUserPayload } from './UserValidator';

const userService = new UserService(new UserRepository());
const userRouter = Router();

userRouter.post('/', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    const created = await userService.createUser(validateCreateUserPayload(req.body));
    return sendSuccess(req, res, created, 201, 'User created');
  } catch (err) {
    return next(err);
  }
});

userRouter.get('/', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(req, res, await userService.listUsers(), 200, 'Users fetched');
  } catch (err) {
    return next(err);
  }
});

userRouter.get('/:id', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    const user = await userService.getUser(positiveInt(req.params.id, 'id'));
    return sendSuccess(req, res, user, 200, 'User fetched');
  } catch (err) {
    return next(err);
  }
});

userRouter.put('/:id', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    const id = positiveInt(req.params.id, 'id');
    const changes = validateUpdateUserPayload(req.body);
    const updated = await userService.updateUser(id, changes, req.user!.user_id);
    return sendSuccess(req, res, updated, 200, 'User updated');
  } catch (err) {
    return next(err);
  }
});

// Soft delete: the row stays, the account can no longer sign in.
userRouter.delete('/:id', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    const id = positiveInt(req.params.id, 'id');
    await userService.updateUser(id, { is_active: false }, req.user!.user_id);
    return sendSuccess(req, res, null, 200, 'User deactivated');
  } catch (err) {
    return next(err);
  }
});

export default userRouter;
