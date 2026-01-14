/**
 * Core 공개 API
 * 외부에서는 이 파일을 통해서만 Core에 접근해야 함
 *
 * @example
 * import { LoginUseCase, User, AUTH_POLICY } from '@/core';
 */

// ============================================
// Common
// ============================================
export { Result, Success, Failure, ok, fail } from './common/result';
export { BusinessError, SystemError, ErrorCode, isBusinessError, isSystemError } from './common/errors';
export type {
  UUID,
  Email,
  DateRange,
  PaginationParams,
  PaginatedResult,
  SortDirection,
  SortParams,
} from './common/types';

// ============================================
// Domain - User
// ============================================
export {
  User,
  UserRole,
  UserStatus,
  CreateUserParams,
  UpdateUserParams,
  createUser,
  isAdmin,
  isSuperAdmin,
  isActive,
} from './domain/user/user.entity';
export {
  IUserRepository,
  UserFindAllParams,
  USER_REPOSITORY,
} from './domain/user/user.repository';

// ============================================
// Domain - Auth
// ============================================
export {
  TokenPayload,
  TokenPair,
  RefreshToken,
  Session,
  isTokenExpired,
} from './domain/auth/token.entity';
export {
  ISessionRepository,
  CreateSessionParams,
  SESSION_REPOSITORY,
} from './domain/auth/session.repository';

// ============================================
// Domain - Payment
// ============================================
export {
  Payment,
  PaymentStatus,
  PaymentMethod,
  CreatePaymentParams,
  RefundParams,
  canBeCancelled,
  canBeRefunded,
  getRemainingRefundableAmount,
  isFullyRefunded,
} from './domain/payment/payment.entity';
export {
  IPaymentRepository,
  PaymentFindAllParams,
  PAYMENT_REPOSITORY,
} from './domain/payment/payment.repository';

// ============================================
// UseCase - Auth
// ============================================
export { LoginUseCase, LoginCommand, LoginResult } from './usecase/auth/login.usecase';
export { RegisterUseCase, RegisterCommand } from './usecase/auth/register.usecase';
export {
  RefreshTokenUseCase,
  RefreshTokenCommand,
  RefreshTokenResult,
} from './usecase/auth/refresh-token.usecase';
export {
  LogoutUseCase,
  LogoutCommand,
  LogoutAllUseCase,
  LogoutAllCommand,
} from './usecase/auth/logout.usecase';

// ============================================
// UseCase - Payment
// ============================================
export {
  CreatePaymentUseCase,
  CreatePaymentCommand,
} from './usecase/payment/create-payment.usecase';
export {
  ProcessPaymentUseCase,
  ProcessPaymentCommand,
  IPaymentGateway,
  ConfirmPaymentParams,
  PaymentGatewayResult,
} from './usecase/payment/process-payment.usecase';
export {
  CancelPaymentUseCase,
  CancelPaymentCommand,
} from './usecase/payment/cancel-payment.usecase';
export {
  RefundPaymentUseCase,
  RefundPaymentCommand,
  RefundGatewayParams,
  RefundGatewayResult,
} from './usecase/payment/refund-payment.usecase';

// ============================================
// UseCase - Admin
// ============================================
export { GetUsersUseCase, GetUsersQuery } from './usecase/admin/get-users.usecase';
export {
  UpdateUserStatusUseCase,
  UpdateUserStatusCommand,
} from './usecase/admin/update-user-status.usecase';
export { GetPaymentsUseCase, GetPaymentsQuery } from './usecase/admin/get-payments.usecase';

// ============================================
// Policy
// ============================================
export { AUTH_POLICY, validatePassword } from './policy/auth.policy';
export { PAYMENT_POLICY, validatePaymentAmount, canRefund } from './policy/payment.policy';

// ============================================
// Shared Interfaces for DI
// ============================================
export interface IPasswordHasher {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
}

export interface IIdGenerator {
  generate(): string;
}

export const PASSWORD_HASHER = Symbol('IPasswordHasher');
export const ID_GENERATOR = Symbol('IIdGenerator');
