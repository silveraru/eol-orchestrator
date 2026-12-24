import UnauthorizedError from '../../common/errors/UnauthorizedError';
import { comparePassword } from '../../common/utils/passwordHash';
import { signJwt } from '../../common/utils/jwt';
import { JWT_EXPIRES_IN } from '../../config/env';
import { IAuthRepository } from './AuthRepository';
import { LoginPayload, LoginResponse } from './AuthTypes';

// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = '$2a$10$UXuXQK6IprGfx6nC7i3bremJykebPGFwyIsfvno/MWMrkNmepC4f.';

class AuthService {
  constructor(private readonly authRepo: IAuthRepository) {}

  async login({ email, password }: LoginPayload): Promise<LoginResponse> {
    const user = await this.authRepo.findUserByEmail(email);
    const passwordMatches = await comparePassword(password, user?.password_hash ?? DUMMY_HASH);

    // One message for every failure, so it never reveals which part was wrong.
    if (!user || !user.is_active || !passwordMatches) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const { user_id, full_name, roles } = user;
    const profile = { user_id, full_name, email: user.email, roles };
    return { token: signJwt(profile), expires_in: JWT_EXPIRES_IN, user: profile };
  }
}

export default AuthService;
