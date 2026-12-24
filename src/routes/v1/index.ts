import { Router } from 'express';
import authMiddleware from '../../common/middlewares/authMiddleware';
import requireRoles from '../../common/middlewares/roleMiddleware';
import { ROLE_ADMIN } from '../../config/env';
import authRouter from '../../modules/auth/AuthController';
import roleRouter from '../../modules/roles/RoleController';
import userRoleRouter from '../../modules/userRoles/UserRoleController';
import userRouter from '../../modules/users/UserController';

const router = Router();
const adminOnly = [authMiddleware, requireRoles(ROLE_ADMIN)];

router.use('/auth', authRouter);
router.use('/users', adminOnly, userRouter);
router.use('/roles', adminOnly, roleRouter);
router.use('/user-roles', adminOnly, userRoleRouter);

export default router;
