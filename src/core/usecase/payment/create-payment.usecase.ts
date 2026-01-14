/**
 * Create Payment UseCase
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok, fail } from '../../common/result';
import { BusinessError } from '../../common/errors';
import { IPaymentRepository } from '../../domain/payment/payment.repository';
import { Payment, PaymentStatus } from '../../domain/payment/payment.entity';
import { IUserRepository } from '../../domain/user/user.repository';
import { isActive } from '../../domain/user/user.entity';

export interface CreatePaymentCommand {
  userId: string;
  orderId: string;
  amount: number;
  currency?: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface IIdGenerator {
  generate(): string;
}

export class CreatePaymentUseCase {
  constructor(
    private readonly paymentRepository: IPaymentRepository,
    private readonly userRepository: IUserRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(command: CreatePaymentCommand): Promise<Result<Payment, BusinessError>> {
    if (command.amount <= 0) {
      return fail(new BusinessError('INVALID_PAYMENT_AMOUNT', '결제 금액은 0보다 커야 합니다'));
    }

    const user = await this.userRepository.findById(command.userId);

    if (!user) {
      return fail(new BusinessError('USER_NOT_FOUND', '사용자를 찾을 수 없습니다'));
    }

    if (!isActive(user)) {
      return fail(new BusinessError('UNAUTHORIZED', '비활성화된 계정입니다'));
    }

    const existingPayment = await this.paymentRepository.findByOrderId(command.orderId);

    if (existingPayment) {
      return fail(new BusinessError('ALREADY_EXISTS', '이미 존재하는 주문입니다'));
    }

    const payment = await this.paymentRepository.create({
      id: this.idGenerator.generate(),
      userId: command.userId,
      orderId: command.orderId,
      amount: command.amount,
      currency: command.currency || 'KRW',
      description: command.description,
      metadata: command.metadata,
    });

    return ok(payment);
  }
}
