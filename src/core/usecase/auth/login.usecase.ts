/**
 * Login UseCase
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok, fail } from '../../common/result';
import { BusinessError } from '../../common/errors';
import { IUserRepository } from '../../domain/user/user.repository';
import { isActive } from '../../domain/user/user.entity';

export interface LoginCommand {
  email: string;
  password: string;
}

export interface LoginResult {
  userId: string;
  email: string;
  name: string;
  role: string;
}

export interface IPasswordHasher {
  compare(password: string, hash: string): Promise<boolean>;
}

export class LoginUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(command: LoginCommand): Promise<Result<LoginResult, BusinessError>> {
    const user = await this.userRepository.findByEmail(command.email);

    if (!user) {
      return fail(new BusinessError('INVALID_CREDENTIALS', '이메일 또는 비밀번호가 올바르지 않습니다'));
    }

    if (!isActive(user)) {
      return fail(new BusinessError('UNAUTHORIZED', '비활성화된 계정입니다'));
    }

    const isPasswordValid = await this.passwordHasher.compare(command.password, user.passwordHash);

    if (!isPasswordValid) {
      return fail(new BusinessError('INVALID_CREDENTIALS', '이메일 또는 비밀번호가 올바르지 않습니다'));
    }

    await this.userRepository.updateLastLogin(user.id);

    return ok({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  }
}
