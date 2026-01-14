/**
 * Register UseCase
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok, fail } from '../../common/result';
import { BusinessError } from '../../common/errors';
import { IUserRepository } from '../../domain/user/user.repository';
import { User, UserRole, createUser } from '../../domain/user/user.entity';

export interface RegisterCommand {
  email: string;
  password: string;
  name: string;
}

export interface IPasswordHasher {
  hash(password: string): Promise<string>;
}

export interface IIdGenerator {
  generate(): string;
}

export class RegisterUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(command: RegisterCommand): Promise<Result<User, BusinessError>> {
    const existingUser = await this.userRepository.existsByEmail(command.email);

    if (existingUser) {
      return fail(new BusinessError('USER_ALREADY_EXISTS', '이미 등록된 이메일입니다'));
    }

    const passwordHash = await this.passwordHasher.hash(command.password);

    const user = createUser({
      id: this.idGenerator.generate(),
      email: command.email,
      passwordHash,
      name: command.name,
      role: UserRole.USER,
    });

    const createdUser = await this.userRepository.create(user);

    return ok(createdUser);
  }
}
