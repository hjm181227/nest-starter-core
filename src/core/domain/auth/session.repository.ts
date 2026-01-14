/**
 * Session Repository 인터페이스
 * Core 영역 - 구현체는 Infra에서 제공
 */

import { UUID } from '../../common/types';
import { Session } from './token.entity';

export interface CreateSessionParams {
  id: UUID;
  userId: UUID;
  token: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
}

export interface ISessionRepository {
  findById(id: UUID): Promise<Session | null>;
  findByToken(token: string): Promise<Session | null>;
  findByUserId(userId: UUID): Promise<Session[]>;
  create(params: CreateSessionParams): Promise<Session>;
  updateLastAccess(id: UUID): Promise<void>;
  delete(id: UUID): Promise<void>;
  deleteAllByUserId(userId: UUID): Promise<void>;
  deleteExpired(): Promise<number>;
}

export const SESSION_REPOSITORY = Symbol('ISessionRepository');
