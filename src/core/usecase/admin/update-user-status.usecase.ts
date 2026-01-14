/**
 * Update User Status UseCase (Admin)
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok, fail } from '../../common/result';
import { BusinessError } from '../../common/errors';
import { IUserRepository } from '../../domain/user/user.repository';
import { User, UserStatus, isSuperAdmin } from '../../domain/user/user.entity';

export interface UpdateUserStatusCommand {
  targetUserId: string;
  status: UserStatus;
  actorUserId: string;
}

export class UpdateUserStatusUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(command: UpdateUserStatusCommand): Promise<Result<User, BusinessError>> {
    const targetUser = await this.userRepository.findById(command.targetUserId);

    if (!targetUser) {
      return fail(new BusinessError('USER_NOT_FOUND', '사용자를 찾을 수 없습니다'));
    }

    // Super Admin은 상태 변경 불가
    if (isSuperAdmin(targetUser)) {
      return fail(new BusinessError('FORBIDDEN', '슈퍼 관리자의 상태는 변경할 수 없습니다'));
    }

    // 자기 자신의 상태 변경 불가
    if (command.targetUserId === command.actorUserId) {
      return fail(new BusinessError('FORBIDDEN', '자신의 상태는 변경할 수 없습니다'));
    }

    const updatedUser = await this.userRepository.update(command.targetUserId, {
      status: command.status,
    });

    return ok(updatedUser);
  }
}
