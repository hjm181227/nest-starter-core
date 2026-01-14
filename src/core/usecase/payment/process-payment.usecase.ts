/**
 * Process Payment UseCase
 * Core 영역 - 프레임워크 의존성 없음
 */

import { Result, ok, fail } from '../../common/result';
import { BusinessError } from '../../common/errors';
import { IPaymentRepository } from '../../domain/payment/payment.repository';
import { Payment, PaymentStatus, PaymentMethod } from '../../domain/payment/payment.entity';

export interface ProcessPaymentCommand {
  paymentId: string;
  method: PaymentMethod;
  gatewayPaymentId: string;
  gatewayResponse?: Record<string, unknown>;
}

export interface IPaymentGateway {
  confirmPayment(params: ConfirmPaymentParams): Promise<PaymentGatewayResult>;
}

export interface ConfirmPaymentParams {
  paymentId: string;
  gatewayPaymentId: string;
  amount: number;
}

export interface PaymentGatewayResult {
  success: boolean;
  gatewayPaymentId: string;
  message?: string;
  data?: Record<string, unknown>;
}

export class ProcessPaymentUseCase {
  constructor(
    private readonly paymentRepository: IPaymentRepository,
    private readonly paymentGateway: IPaymentGateway,
  ) {}

  async execute(command: ProcessPaymentCommand): Promise<Result<Payment, BusinessError>> {
    const payment = await this.paymentRepository.findById(command.paymentId);

    if (!payment) {
      return fail(new BusinessError('PAYMENT_NOT_FOUND', '결제 정보를 찾을 수 없습니다'));
    }

    if (payment.status !== PaymentStatus.PENDING) {
      return fail(new BusinessError('PAYMENT_ALREADY_COMPLETED', '이미 처리된 결제입니다'));
    }

    await this.paymentRepository.updateStatus(payment.id, PaymentStatus.PROCESSING);

    try {
      const result = await this.paymentGateway.confirmPayment({
        paymentId: payment.id,
        gatewayPaymentId: command.gatewayPaymentId,
        amount: payment.amount,
      });

      if (!result.success) {
        const failedPayment = await this.paymentRepository.updateStatus(
          payment.id,
          PaymentStatus.FAILED,
          { gatewayResponse: result.data },
        );
        return fail(new BusinessError('PAYMENT_FAILED', result.message || '결제에 실패했습니다'));
      }

      const completedPayment = await this.paymentRepository.updateStatus(
        payment.id,
        PaymentStatus.COMPLETED,
        {
          method: command.method,
          gatewayPaymentId: command.gatewayPaymentId,
          gatewayResponse: command.gatewayResponse,
          paidAt: new Date(),
        },
      );

      return ok(completedPayment);
    } catch (error) {
      await this.paymentRepository.updateStatus(payment.id, PaymentStatus.FAILED);
      return fail(new BusinessError('PAYMENT_FAILED', '결제 처리 중 오류가 발생했습니다'));
    }
  }
}
