import { IsString, IsNumber, IsOptional, IsEnum, Min, Max, IsObject } from 'class-validator';
import { PaymentMethod, PaymentStatus } from '@/core';

export class CreatePaymentDto {
  @IsString()
  orderId: string;

  @IsNumber()
  @Min(100, { message: '최소 결제 금액은 100원입니다' })
  @Max(100_000_000, { message: '최대 결제 금액은 1억원입니다' })
  amount: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;
}

export class ProcessPaymentDto {
  @IsString()
  paymentId: string;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsString()
  gatewayPaymentId: string;

  @IsObject()
  @IsOptional()
  gatewayResponse?: Record<string, unknown>;
}

export class CancelPaymentDto {
  @IsString()
  @IsOptional()
  reason?: string;
}

export class RefundPaymentDto {
  @IsNumber()
  @Min(100, { message: '최소 환불 금액은 100원입니다' })
  amount: number;

  @IsString()
  @IsOptional()
  reason?: string;
}

export class PaymentQueryDto {
  @IsNumber()
  @IsOptional()
  page?: number;

  @IsNumber()
  @IsOptional()
  limit?: number;

  @IsEnum(PaymentStatus)
  @IsOptional()
  status?: PaymentStatus;

  @IsEnum(PaymentMethod)
  @IsOptional()
  method?: PaymentMethod;
}

export class PaymentResponseDto {
  id: string;
  userId: string;
  orderId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method?: PaymentMethod;
  description?: string;
  refundedAmount: number;
  paidAt?: Date;
  cancelledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
