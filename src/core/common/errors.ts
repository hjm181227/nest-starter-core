/**
 * 비즈니스 에러 및 시스템 에러 정의
 * Core 영역에서 사용하는 에러 타입
 */

export type ErrorCode =
  // 인증 관련
  | 'INVALID_CREDENTIALS'
  | 'INVALID_PASSWORD'
  | 'USER_NOT_FOUND'
  | 'USER_ALREADY_EXISTS'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_INVALID'
  | 'UNAUTHORIZED'
  | 'SESSION_EXPIRED'
  // 결제 관련
  | 'PAYMENT_FAILED'
  | 'PAYMENT_NOT_FOUND'
  | 'PAYMENT_ALREADY_COMPLETED'
  | 'PAYMENT_ALREADY_CANCELLED'
  | 'INVALID_PAYMENT_AMOUNT'
  | 'REFUND_FAILED'
  | 'REFUND_AMOUNT_EXCEEDED'
  // 일반
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'ALREADY_EXISTS'
  | 'FORBIDDEN'
  | 'INTERNAL_ERROR';

export class BusinessError extends Error {
  readonly type = 'BusinessError' as const;

  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'BusinessError';
    Object.setPrototypeOf(this, BusinessError.prototype);
  }

  toJSON() {
    return {
      type: this.type,
      code: this.code,
      message: this.message,
      details: this.details,
    };
  }
}

export class SystemError extends Error {
  readonly type = 'SystemError' as const;

  constructor(
    public readonly code: string,
    public readonly cause?: Error,
    message?: string,
  ) {
    super(message || cause?.message || 'System error occurred');
    this.name = 'SystemError';
    Object.setPrototypeOf(this, SystemError.prototype);
  }

  toJSON() {
    return {
      type: this.type,
      code: this.code,
      message: this.message,
    };
  }
}

export const isBusinessError = (error: unknown): error is BusinessError => {
  return error instanceof BusinessError;
};

export const isSystemError = (error: unknown): error is SystemError => {
  return error instanceof SystemError;
};
