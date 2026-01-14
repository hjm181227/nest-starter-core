/**
 * Payment Repository 인터페이스
 * Core 영역 - 구현체는 Infra에서 제공
 */

import { UUID, PaginationParams, PaginatedResult, DateRange } from '../../common/types';
import { Payment, PaymentStatus, PaymentMethod, CreatePaymentParams } from './payment.entity';

export interface IPaymentRepository {
  findById(id: UUID): Promise<Payment | null>;
  findByOrderId(orderId: string): Promise<Payment | null>;
  findByGatewayPaymentId(gatewayPaymentId: string): Promise<Payment | null>;
  findAll(params: PaymentFindAllParams): Promise<PaginatedResult<Payment>>;
  findByUserId(userId: UUID, params: PaginationParams): Promise<PaginatedResult<Payment>>;
  create(params: CreatePaymentParams & { id: UUID }): Promise<Payment>;
  updateStatus(id: UUID, status: PaymentStatus, data?: Partial<Payment>): Promise<Payment>;
  updateRefundedAmount(id: UUID, refundedAmount: number): Promise<Payment>;
}

export interface PaymentFindAllParams extends PaginationParams {
  userId?: UUID;
  status?: PaymentStatus;
  method?: PaymentMethod;
  dateRange?: DateRange;
  search?: string;
}

export const PAYMENT_REPOSITORY = Symbol('IPaymentRepository');
