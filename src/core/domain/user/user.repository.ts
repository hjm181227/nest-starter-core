/**
 * User Repository 인터페이스
 * Core 영역 - 구현체는 Infra에서 제공
 */

import { UUID, Email, PaginationParams, PaginatedResult } from '../../common/types';
import { User, CreateUserParams, UpdateUserParams, UserStatus, UserRole } from './user.entity';

export interface IUserRepository {
  findById(id: UUID): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  findAll(params: UserFindAllParams): Promise<PaginatedResult<User>>;
  create(params: CreateUserParams & { id: UUID }): Promise<User>;
  update(id: UUID, params: UpdateUserParams): Promise<User>;
  delete(id: UUID): Promise<void>;
  updateLastLogin(id: UUID): Promise<void>;
  existsByEmail(email: Email): Promise<boolean>;
}

export interface UserFindAllParams extends PaginationParams {
  status?: UserStatus;
  role?: UserRole;
  search?: string;
}

export const USER_REPOSITORY = Symbol('IUserRepository');
