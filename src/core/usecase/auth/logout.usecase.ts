/**
 * Logout UseCase
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok, fail } from '../../common/result';
import { BusinessError } from '../../common/errors';
import { ISessionRepository } from '../../domain/auth/session.repository';

export interface LogoutCommand {
  sessionToken: string;
}

export class LogoutUseCase {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute(command: LogoutCommand): Promise<Result<void, BusinessError>> {
    const session = await this.sessionRepository.findByToken(command.sessionToken);

    if (!session) {
      return fail(new BusinessError('SESSION_EXPIRED', '세션이 만료되었습니다'));
    }

    await this.sessionRepository.delete(session.id);

    return ok(undefined);
  }
}

export interface LogoutAllCommand {
  userId: string;
}

export class LogoutAllUseCase {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute(command: LogoutAllCommand): Promise<Result<void, BusinessError>> {
    await this.sessionRepository.deleteAllByUserId(command.userId);
    return ok(undefined);
  }
}
