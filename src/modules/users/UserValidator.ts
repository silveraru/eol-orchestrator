import BadRequestError from '../../common/errors/BadRequestError';
import {
  asBody, newPassword, optionalString, positiveInt, requiredString, validEmail,
} from '../../common/utils/validation';
import { CreateUserPayload, UpdateUserPayload } from './User';

export function validateCreateUserPayload(input: unknown): CreateUserPayload {
  const body = asBody(input);
  if (!Array.isArray(body.role_ids) || body.role_ids.length === 0) {
    throw new BadRequestError('role_ids is required');
  }
  return {
    full_name: requiredString(body, 'full_name', 150),
    email: validEmail(body),
    password: newPassword(body, 'password'),
    employee_code: optionalString(body, 'employee_code', 50),
    mobile_number: optionalString(body, 'mobile_number', 20),
    role_ids: [...new Set(body.role_ids.map((id) => positiveInt(id, 'role_ids')))],
  };
}

export function validateUpdateUserPayload(input: unknown): UpdateUserPayload {
  const body = asBody(input);
  const payload: UpdateUserPayload = {};
  if (body.full_name !== undefined) payload.full_name = requiredString(body, 'full_name', 150);
  if (body.email !== undefined) payload.email = validEmail(body);
  if (body.employee_code !== undefined) payload.employee_code = optionalString(body, 'employee_code', 50);
  if (body.mobile_number !== undefined) payload.mobile_number = optionalString(body, 'mobile_number', 20);
  if (body.is_active !== undefined) {
    if (typeof body.is_active !== 'boolean') throw new BadRequestError('is_active must be true or false');
    payload.is_active = body.is_active;
  }
  if (Object.keys(payload).length === 0) throw new BadRequestError('Nothing to update');
  return payload;
}
