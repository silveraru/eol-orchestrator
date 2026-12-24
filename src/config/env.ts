import 'dotenv/config';

function required(name: string, minLength = 1): string {
  const value = process.env[name];
  if (!value || value.length < minLength) {
    throw new Error(`${name} must be set (at least ${minLength} characters). See .env.example`);
  }
  return value;
}

export const PORT = Number(process.env.PORT) || 4020;

export const DB_HOST = process.env.DB_HOST || 'localhost';
export const DB_PORT = Number(process.env.DB_PORT) || 5440;
export const DB_NAME = process.env.DB_NAME || 'platform';
export const DB_USER = process.env.DB_USER || 'platform';
export const DB_PASS = required('DB_PASS');

export const JWT_SECRET = required('JWT_SECRET', 32);
export const JWT_EXPIRES_IN = Number(process.env.JWT_EXPIRES_IN) || 3600;

export const JAVA_SERVICE_BASE_URL = process.env.JAVA_SERVICE_BASE_URL || 'http://localhost:8020';
export const JAVA_SERVICE_TIMEOUT = Number(process.env.JAVA_SERVICE_TIMEOUT) || 10000;
export const INTERNAL_API_KEY = required('INTERNAL_API_KEY', 32);

export const ROLE_ADMIN = 'ADMIN';
