import {
  IPaymentGateway,
  ConfirmPaymentParams,
  PaymentGatewayResult,
  RefundGatewayParams,
  RefundGatewayResult,
} from '@/core';

export interface IPaymentGatewayExtended extends IPaymentGateway {
  refundPayment(params: RefundGatewayParams): Promise<RefundGatewayResult>;
}

export { ConfirmPaymentParams, PaymentGatewayResult, RefundGatewayParams, RefundGatewayResult };
