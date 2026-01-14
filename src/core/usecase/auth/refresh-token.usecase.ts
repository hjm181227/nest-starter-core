/**
 * Refresh Token UseCase
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok, fail } from '../../common/result';
import { BusinessError } from '../../common/errors';
import { ISessionRepository } from '../../domain/auth/session.repository';
import { IUserRepository } from '../../domain/user/user.repository';
import { isTokenExpired } from '../../domain/auth/token.entity';
import { isActive } from '../../domain/user/user.entity';

export interface RefreshTokenCommand {
  sessionToken: string;
}

export interface RefreshTokenResult {
  userId: string;
  email: string;
  name: string;
  role: string;
}

export class RefreshTokenUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(command: RefreshTokenCommand): Promise<Result<RefreshTokenResult, BusinessError>> {
    const session = await this.sessionRepository.findByToken(command.sessionToken);

    if (!session) {
      return fail(new BusinessError('SESSION_EXPIRED', '세션이 만료되었습니다'));
    }

    if (isTokenExpired(session.expiresAt)) {
      await this.sessionRepository.delete(session.id);
      return fail(new BusinessError('SESSION_EXPIRED', '세션이 만료되었습니다'));
    }

    const user = await this.userRepository.findById(session.userId);

    if (!user) {
      return fail(new BusinessError('USER_NOT_FOUND', '사용자를 찾을 수 없습니다'));
    }

    if (!isActive(user)) {
      return fail(new BusinessError('UNAUTHORIZED', '비활성화된 계정입니다'));
    }

    await this.sessionRepository.updateLastAccess(session.id);

    return ok({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  }
}
