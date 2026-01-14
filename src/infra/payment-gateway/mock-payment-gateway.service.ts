import { Injectable, Logger } from '@nestjs/common';
import {
  IPaymentGatewayExtended,
  ConfirmPaymentParams,
  PaymentGatewayResult,
  RefundGatewayParams,
  RefundGatewayResult,
} from './payment-gateway.interface';

/**
 * Mock Payment Gateway for development and testing
 * Replace with actual gateway implementation (TossPayments, Stripe, etc.)
 */
@Injectable()
export class MockPaymentGatewayService implements IPaymentGatewayExtended {
  private readonly logger = new Logger(MockPaymentGatewayService.name);

  async confirmPayment(params: ConfirmPaymentParams): Promise<PaymentGatewayResult> {
    this.logger.log(`[Mock] Confirming payment: ${params.paymentId}, amount: ${params.amount}`);

    // Simulate API call delay
    await this.delay(500);

    // Simulate success (95% success rate for testing)
    const isSuccess = Math.random() > 0.05;

    if (isSuccess) {
      return {
        success: true,
        gatewayPaymentId: params.gatewayPaymentId,
        data: {
          approvedAt: new Date().toISOString(),
          method: 'CARD',
          card: {
            company: 'MOCK_CARD',
            number: '****-****-****-1234',
          },
        },
      };
    }

    return {
      success: false,
      gatewayPaymentId: params.gatewayPaymentId,
      message: '결제가 거절되었습니다',
      data: {
        errorCode: 'PAYMENT_DECLINED',
      },
    };
  }

  async refundPayment(params: RefundGatewayParams): Promise<RefundGatewayResult> {
    this.logger.log(
      `[Mock] Refunding payment: ${params.gatewayPaymentId}, amount: ${params.amount}`,
    );

    // Simulate API call delay
    await this.delay(500);

    // Simulate success (98% success rate for refunds)
    const isSuccess = Math.random() > 0.02;

    if (isSuccess) {
      return {
        success: true,
        refundId: `refund_${Date.now()}`,
        data: {
          refundedAt: new Date().toISOString(),
          refundedAmount: params.amount,
        },
      };
    }

    return {
      success: false,
      message: '환불 처리에 실패했습니다',
      data: {
        errorCode: 'REFUND_FAILED',
      },
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
