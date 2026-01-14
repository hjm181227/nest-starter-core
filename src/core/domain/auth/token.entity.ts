/**
 * Token 관련 도메인 타입
 * Core 영역 - 프레임워크 의존성 없음
 */

import { UUID } from '../../common/types';

export interface TokenPayload {
  sub: UUID;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RefreshToken {
  id: UUID;
  userId: UUID;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  revokedAt?: Date;
}

export interface Session {
  id: UUID;
  userId: UUID;
  token: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
  createdAt: Date;
  lastAccessAt: Date;
}

export const isTokenExpired = (expiresAt: Date): boolean => {
  return new Date() > expiresAt;
};
