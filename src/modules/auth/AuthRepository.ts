import pool from '../../db/PgClient';
import { AuthUser } from './AuthTypes';

export interface IAuthRepository {
  findUserByEmail(email: string): Promise<AuthUser | null>;
}

export class AuthRepository implements IAuthRepository {
  async findUserByEmail(email: string): Promise<AuthUser | null> {
    const res = await pool.query<AuthUser>(
      `SELECT u.user_id, u.full_name, u.email, u.is_active, u.password_hash,
              ARRAY(SELECT r.role_name::text
                    FROM user_roles ur
                    JOIN roles r ON r.role_id = ur.role_id
                    WHERE ur.user_id = u.user_id
                    ORDER BY r.role_name) AS roles
       FROM users u
       WHERE LOWER(u.email) = LOWER($1)`,
      [email],
    );
    return res.rows[0] ?? null;
  }
}
