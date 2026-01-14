/**
 * User 도메인 엔티티
 * Core 영역 - 프레임워크 의존성 없음
 */

import { UUID, Email } from '../../common/types';

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  DELETED = 'DELETED',
}

export interface User {
  id: UUID;
  email: Email;
  passwordHash: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  metadata?: Record<string, unknown>;
}

export interface CreateUserParams {
  email: Email;
  passwordHash: string;
  name: string;
  role?: UserRole;
}

export interface UpdateUserParams {
  name?: string;
  role?: UserRole;
  status?: UserStatus;
  metadata?: Record<string, unknown>;
}

export const createUser = (params: CreateUserParams & { id: UUID }): User => {
  const now = new Date();
  return {
    id: params.id,
    email: params.email,
    passwordHash: params.passwordHash,
    name: params.name,
    role: params.role || UserRole.USER,
    status: UserStatus.ACTIVE,
    createdAt: now,
    updatedAt: now,
  };
};

export const isAdmin = (user: User): boolean => {
  return user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN;
};

export const isSuperAdmin = (user: User): boolean => {
  return user.role === UserRole.SUPER_ADMIN;
};

export const isActive = (user: User): boolean => {
  return user.status === UserStatus.ACTIVE;
};
