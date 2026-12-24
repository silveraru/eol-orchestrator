import { Router, Response, NextFunction } from 'express';
import { AppRequest } from '../../common/types/AppRequest';
import { sendSuccess } from '../../common/utils/response';
import pool from '../../db/PgClient';

const roleRouter = Router();

roleRouter.get('/', async (req: AppRequest, res: Response, next: NextFunction) => {
  try {
    const roles = await pool.query('SELECT role_id, role_name FROM roles ORDER BY role_name');
    return sendSuccess(req, res, roles.rows, 200, 'Roles fetched');
  } catch (err) {
    return next(err);
  }
});

export default roleRouter;
