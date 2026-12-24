import BadRequestError from '../errors/BadRequestError';

export type Body = Record<string, unknown>;

export function asBody(value: unknown): Body {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BadRequestError('A JSON object is required');
  }
  return value as Body;
}

export function requiredString(body: Body, field: string, maxLength: number): string {
  const value = body[field];
  if (typeof value !== 'string' || !value.trim()) throw new BadRequestError(`${field} is required`);
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new BadRequestError(`${field} must be at most ${maxLength} characters`);
  }
  return trimmed;
}

/** undefined means "not sent"; null or an empty string means "clear it". */
export function optionalString(body: Body, field: string, maxLength: number): string | null | undefined {
  const value = body[field];
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  return requiredString(body, field, maxLength);
}

export function validEmail(body: Body, field = 'email'): string {
  const email = requiredString(body, field, 150).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequestError(`${field} is not valid`);
  return email;
}

/** Passwords are never trimmed. bcrypt only reads the first 72 bytes, so longer ones are refused. */
export function newPassword(body: Body, field: string): string {
  const value = body[field];
  if (typeof value !== 'string' || value.length < 8) {
    throw new BadRequestError(`${field} must be at least 8 characters`);
  }
  if (Buffer.byteLength(value) > 72) throw new BadRequestError(`${field} is too long`);
  return value;
}

export function positiveInt(value: unknown, field: string): number {
  const number = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  if (typeof number !== 'number' || !Number.isInteger(number) || number <= 0 || number > 2147483647) {
    throw new BadRequestError(`${field} must be a positive whole number`);
  }
  return number;
}
