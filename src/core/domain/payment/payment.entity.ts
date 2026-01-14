/**
 * Payment 도메인 엔티티
 * Core 영역 - 프레임워크 의존성 없음
 */

import { UUID } from '../../common/types';

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
}

export enum PaymentMethod {
  CARD = 'CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  VIRTUAL_ACCOUNT = 'VIRTUAL_ACCOUNT',
  MOBILE = 'MOBILE',
  EASY_PAY = 'EASY_PAY',
}

export interface Payment {
  id: UUID;
  userId: UUID;
  orderId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method?: PaymentMethod;
  gatewayPaymentId?: string;
  gatewayResponse?: Record<string, unknown>;
  description?: string;
  metadata?: Record<string, unknown>;
  paidAt?: Date;
  cancelledAt?: Date;
  refundedAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentParams {
  userId: UUID;
  orderId: string;
  amount: number;
  currency?: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface RefundParams {
  paymentId: UUID;
  amount: number;
  reason?: string;
}

export const canBeCancelled = (payment: Payment): boolean => {
  return payment.status === PaymentStatus.PENDING || payment.status === PaymentStatus.PROCESSING;
};

export const canBeRefunded = (payment: Payment): boolean => {
  return (
    payment.status === PaymentStatus.COMPLETED ||
    payment.status === PaymentStatus.PARTIALLY_REFUNDED
  );
};

export const getRemainingRefundableAmount = (payment: Payment): number => {
  return payment.amount - payment.refundedAmount;
};

export const isFullyRefunded = (payment: Payment): boolean => {
  return payment.refundedAmount >= payment.amount;
};
