import UnauthorizedError from '../src/common/errors/UnauthorizedError';
import { verifyJwt } from '../src/common/utils/jwt';
import { hashPassword } from '../src/common/utils/passwordHash';
import AuthService from '../src/modules/auth/AuthService';
import { AuthUser } from '../src/modules/auth/AuthTypes';

describe('AuthService.login', () => {
  let user: AuthUser;
  const service = new AuthService({
    findUserByEmail: async (email) => (email === user.email ? user : null),
  });

  beforeEach(async () => {
    user = {
      user_id: 1,
      full_name: 'Admin',
      email: 'admin@example.com',
      is_active: true,
      password_hash: await hashPassword('Password123'),
      roles: ['ADMIN'],
    };
  });

  it('returns a token carrying the roles, and no password hash', async () => {
    const result = await service.login({ email: user.email, password: 'Password123' });
    expect(verifyJwt(result.token)).toMatchObject({ user_id: 1, roles: ['ADMIN'] });
    expect(JSON.stringify(result)).not.toContain(user.password_hash);
  });

  it('gives the same error for a wrong password, unknown email and inactive user', async () => {
    const expected = new UnauthorizedError('Invalid email or password');
    await expect(service.login({ email: user.email, password: 'nope' })).rejects.toThrow(expected);
    await expect(service.login({ email: 'x@example.com', password: 'Password123' })).rejects.toThrow(expected);
    user.is_active = false;
    await expect(service.login({ email: user.email, password: 'Password123' })).rejects.toThrow(expected);
  });
});
