/**
 * Get Users UseCase (Admin)
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok } from '../../common/result';
import { PaginatedResult } from '../../common/types';
import { IUserRepository, UserFindAllParams } from '../../domain/user/user.repository';
import { User } from '../../domain/user/user.entity';

export interface GetUsersQuery extends UserFindAllParams {}

export class GetUsersUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(query: GetUsersQuery): Promise<Result<PaginatedResult<User>>> {
    const result = await this.userRepository.findAll({
      page: query.page || 1,
      limit: query.limit || 20,
      status: query.status,
      role: query.role,
      search: query.search,
    });

    return ok(result);
  }
}
