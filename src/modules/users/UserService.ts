import BadRequestError from '../../common/errors/BadRequestError';
import NotFoundError from '../../common/errors/NotFoundError';
import { hashPassword } from '../../common/utils/passwordHash';
import { CreateUserPayload, UpdateUserPayload, User } from './User';
import { IUserRepository } from './UserRepository';

class UserService {
  constructor(private readonly userRepo: IUserRepository) {}

  async createUser({ password, role_ids, ...user }: CreateUserPayload): Promise<User> {
    const id = await this.userRepo.createWithRoles(
      { ...user, password_hash: await hashPassword(password) },
      role_ids,
    );
    return this.getUser(id);
  }

  async getUser(id: number): Promise<User> {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  listUsers(): Promise<User[]> {
    return this.userRepo.findAll();
  }

  async updateUser(id: number, changes: UpdateUserPayload, actingUserId: number): Promise<User> {
    if (changes.is_active === false && id === actingUserId) {
      throw new BadRequestError('You cannot deactivate your own account');
    }
    if (!(await this.userRepo.update(id, changes))) throw new NotFoundError('User not found');
    return this.getUser(id);
  }
}

export default UserService;
