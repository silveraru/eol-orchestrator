import { Router, Response, NextFunction } from 'express';
import BadRequestError from '../../common/errors/BadRequestError';
import { AppRequest } from '../../common/types/AppRequest';
import { sendSuccess } from '../../common/utils/response';
import { asBody, positiveInt } from '../../common/utils/validation';
import { javaClient } from '../../services/JavaClient';

interface UserRoleJava {
  userId: number;
  roleId: number;
}

const PATH = '/internal/user-roles';
const toApi = ({ userId, roleId }: UserRoleJava) => ({ user_id: userId, role_id: roleId });

const userRoleRouter = Router();

userRoleRouter.post('/', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    const body = asBody(req.body);
    const created = await javaClient.post<UserRoleJava>(req, PATH, {
      userId: positiveInt(body.user_id, 'user_id'),
      roleId: positiveInt(body.role_id, 'role_id'),
    });
    return sendSuccess(req, res, toApi(created), 201, 'Role assigned');
  } catch (err) {
    return next(err);
  }
});

userRoleRouter.get('/by-user/:userId', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    const userId = positiveInt(req.params.userId, 'userId');
    const roles = await javaClient.get<UserRoleJava[]>(req, `${PATH}/by-user/${userId}`);
    return sendSuccess(req, res, roles.map(toApi), 200, 'Roles fetched for the user');
  } catch (err) {
    return next(err);
  }
});

userRoleRouter.delete('/:userId/:roleId', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    const userId = positiveInt(req.params.userId, 'userId');
    const roleId = positiveInt(req.params.roleId, 'roleId');
    // Keeps an admin from locking themselves (or everyone) out.
    if (userId === req.user!.user_id) throw new BadRequestError('You cannot remove your own roles');
    await javaClient.delete(req, `${PATH}/${userId}/${roleId}`);
    return sendSuccess(req, res, null, 200, 'Role removed');
  } catch (err) {
    return next(err);
  }
});

export default userRoleRouter;
