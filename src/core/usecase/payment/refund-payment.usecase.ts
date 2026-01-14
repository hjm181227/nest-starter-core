/**
 * Refund Payment UseCase
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok, fail } from '../../common/result';
import { BusinessError } from '../../common/errors';
import { IPaymentRepository } from '../../domain/payment/payment.repository';
import {
  Payment,
  PaymentStatus,
  canBeRefunded,
  getRemainingRefundableAmount,
  isFullyRefunded,
} from '../../domain/payment/payment.entity';

export interface RefundPaymentCommand {
  paymentId: string;
  amount: number;
  reason?: string;
}

export interface IPaymentGateway {
  refundPayment(params: RefundGatewayParams): Promise<RefundGatewayResult>;
}

export interface RefundGatewayParams {
  gatewayPaymentId: string;
  amount: number;
  reason?: string;
}

export interface RefundGatewayResult {
  success: boolean;
  refundId?: string;
  message?: string;
  data?: Record<string, unknown>;
}

export class RefundPaymentUseCase {
  constructor(
    private readonly paymentRepository: IPaymentRepository,
    private readonly paymentGateway: IPaymentGateway,
  ) {}

  async execute(command: RefundPaymentCommand): Promise<Result<Payment, BusinessError>> {
    const payment = await this.paymentRepository.findById(command.paymentId);

    if (!payment) {
      return fail(new BusinessError('PAYMENT_NOT_FOUND', '결제 정보를 찾을 수 없습니다'));
    }

    if (!canBeRefunded(payment)) {
      return fail(new BusinessError('REFUND_FAILED', '환불할 수 없는 결제입니다'));
    }

    const remainingAmount = getRemainingRefundableAmount(payment);

    if (command.amount > remainingAmount) {
      return fail(
        new BusinessError(
          'REFUND_AMOUNT_EXCEEDED',
          `환불 가능 금액(${remainingAmount}원)을 초과했습니다`,
        ),
      );
    }

    if (command.amount <= 0) {
      return fail(new BusinessError('INVALID_PAYMENT_AMOUNT', '환불 금액은 0보다 커야 합니다'));
    }

    if (!payment.gatewayPaymentId) {
      return fail(new BusinessError('REFUND_FAILED', '결제 게이트웨이 정보가 없습니다'));
    }

    try {
      const result = await this.paymentGateway.refundPayment({
        gatewayPaymentId: payment.gatewayPaymentId,
        amount: command.amount,
        reason: command.reason,
      });

      if (!result.success) {
        return fail(new BusinessError('REFUND_FAILED', result.message || '환불에 실패했습니다'));
      }

      const newRefundedAmount = payment.refundedAmount + command.amount;
      const newStatus = isFullyRefunded({ ...payment, refundedAmount: newRefundedAmount })
        ? PaymentStatus.REFUNDED
        : PaymentStatus.PARTIALLY_REFUNDED;

      const updatedPayment = await this.paymentRepository.updateStatus(payment.id, newStatus, {
        refundedAmount: newRefundedAmount,
        metadata: {
          ...payment.metadata,
          lastRefund: {
            amount: command.amount,
            reason: command.reason,
            refundId: result.refundId,
            refundedAt: new Date().toISOString(),
          },
        },
      });

      return ok(updatedPayment);
    } catch (error) {
      return fail(new BusinessError('REFUND_FAILED', '환불 처리 중 오류가 발생했습니다'));
    }
  }
}
