/**
 * Get Payments UseCase (Admin)
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok } from '../../common/result';
import { PaginatedResult } from '../../common/types';
import { IPaymentRepository, PaymentFindAllParams } from '../../domain/payment/payment.repository';
import { Payment } from '../../domain/payment/payment.entity';

export interface GetPaymentsQuery extends PaymentFindAllParams {}

export class GetPaymentsUseCase {
  constructor(private readonly paymentRepository: IPaymentRepository) {}

  async execute(query: GetPaymentsQuery): Promise<Result<PaginatedResult<Payment>>> {
    const result = await this.paymentRepository.findAll({
      page: query.page || 1,
      limit: query.limit || 20,
      userId: query.userId,
      status: query.status,
      method: query.method,
      dateRange: query.dateRange,
      search: query.search,
    });

    return ok(result);
  }
}
