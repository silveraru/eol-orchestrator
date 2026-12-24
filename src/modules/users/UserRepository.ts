import { DatabaseError } from 'pg';
import BadRequestError from '../../common/errors/BadRequestError';
import ConflictError from '../../common/errors/ConflictError';
import pool from '../../db/PgClient';
import { UpdateUserPayload, User } from './User';

// password_hash is deliberately not selected.
const SELECT_USER = `
  SELECT u.user_id, u.full_name, u.email, u.employee_code, u.mobile_number, u.is_active,
         ARRAY(SELECT r.role_name::text
               FROM user_roles ur
               JOIN roles r ON r.role_id = ur.role_id
               WHERE ur.user_id = u.user_id
               ORDER BY r.role_name) AS roles
  FROM users u`;

const UPDATABLE = ['full_name', 'email', 'employee_code', 'mobile_number', 'is_active'] as const;

export interface NewUser {
  full_name: string;
  email: string;
  password_hash: string;
  employee_code?: string | null;
  mobile_number?: string | null;
}

export interface IUserRepository {
  createWithRoles(user: NewUser, roleIds: number[]): Promise<number>;
  findById(id: number): Promise<User | null>;
  findAll(): Promise<User[]>;
  update(id: number, changes: UpdateUserPayload): Promise<boolean>;
}

function translate(err: unknown): unknown {
  if (err instanceof DatabaseError) {
    if (err.constraint === 'users_email_lower_key') return new ConflictError('Email already exists');
    if (err.constraint === 'user_roles_role_id_fkey') return new BadRequestError('Unknown role in role_ids');
  }
  return err;
}

export class UserRepository implements IUserRepository {
  async createWithRoles(user: NewUser, roleIds: number[]): Promise<number> {
    try {
      // One statement, so the user and their roles are saved together or not at all.
      const res = await pool.query<{ user_id: number }>(
        `WITH created AS (
           INSERT INTO users (full_name, email, password_hash, employee_code, mobile_number)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING user_id
         ), assigned AS (
           INSERT INTO user_roles (user_id, role_id)
           SELECT created.user_id, role_id FROM created, unnest($6::int[]) AS role_id
         )
         SELECT user_id FROM created`,
        [user.full_name, user.email, user.password_hash, user.employee_code ?? null, user.mobile_number ?? null, roleIds],
      );
      return res.rows[0].user_id;
    } catch (err) {
      throw translate(err);
    }
  }

  async findById(id: number): Promise<User | null> {
    const res = await pool.query<User>(`${SELECT_USER} WHERE u.user_id = $1`, [id]);
    return res.rows[0] ?? null;
  }

  async findAll(): Promise<User[]> {
    const res = await pool.query<User>(`${SELECT_USER} ORDER BY u.user_id`);
    return res.rows;
  }

  async update(id: number, changes: UpdateUserPayload): Promise<boolean> {
    // Column names come from the fixed list above, never from the request.
    const columns = UPDATABLE.filter((column) => changes[column] !== undefined);
    const assignments = columns.map((column, i) => `${column} = $${i + 2}`);
    try {
      const res = await pool.query(
        `UPDATE users SET ${[...assignments, 'updated_at = now()'].join(', ')} WHERE user_id = $1`,
        [id, ...columns.map((column) => changes[column])],
      );
      return res.rowCount === 1;
    } catch (err) {
      throw translate(err);
    }
  }
}
