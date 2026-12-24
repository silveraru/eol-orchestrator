import AppError from './AppError';

class ForbiddenError extends AppError {
  constructor(message: string) {
    super('FORBIDDEN', message, 403);
  }
}

export default ForbiddenError;
