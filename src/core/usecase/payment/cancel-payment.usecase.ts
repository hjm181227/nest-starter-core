/**
 * Cancel Payment UseCase
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok, fail } from '../../common/result';
import { BusinessError } from '../../common/errors';
import { IPaymentRepository } from '../../domain/payment/payment.repository';
import { Payment, PaymentStatus, canBeCancelled } from '../../domain/payment/payment.entity';

export interface CancelPaymentCommand {
  paymentId: string;
  reason?: string;
}

export class CancelPaymentUseCase {
  constructor(private readonly paymentRepository: IPaymentRepository) {}

  async execute(command: CancelPaymentCommand): Promise<Result<Payment, BusinessError>> {
    const payment = await this.paymentRepository.findById(command.paymentId);

    if (!payment) {
      return fail(new BusinessError('PAYMENT_NOT_FOUND', '결제 정보를 찾을 수 없습니다'));
    }

    if (!canBeCancelled(payment)) {
      return fail(
        new BusinessError(
          'PAYMENT_ALREADY_COMPLETED',
          '이미 완료되었거나 취소된 결제는 취소할 수 없습니다',
        ),
      );
    }

    const cancelledPayment = await this.paymentRepository.updateStatus(
      payment.id,
      PaymentStatus.CANCELLED,
      {
        cancelledAt: new Date(),
        metadata: {
          ...payment.metadata,
          cancelReason: command.reason,
        },
      },
    );

    return ok(cancelledPayment);
  }
}
