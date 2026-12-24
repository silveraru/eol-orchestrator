import { Pool } from 'pg';
import { DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT } from '../config/env';
import logger from '../config/logger';

const pool = new Pool({
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASS,
  database: DB_NAME,
  port: DB_PORT,
  max: 10,
  idleTimeoutMillis: 30000,
});

// Without a listener, a dropped idle connection would crash the process.
pool.on('error', (err) => logger.error('Idle database connection failed', { error: err.message }));

export default pool;
