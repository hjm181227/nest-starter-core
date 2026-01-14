import { Injectable, Inject } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  CreatePaymentUseCase,
  ProcessPaymentUseCase,
  CancelPaymentUseCase,
  RefundPaymentUseCase,
  IPaymentRepository,
  IUserRepository,
  IPaymentGateway,
  PAYMENT_REPOSITORY,
  USER_REPOSITORY,
  Payment,
  PaginatedResult,
  PaginationParams,
  validatePaymentAmount,
  BusinessError,
} from '@/core';
import {
  CreatePaymentDto,
  ProcessPaymentDto,
  CancelPaymentDto,
  RefundPaymentDto,
} from '../dto/payment.dto';

export const PAYMENT_GATEWAY = Symbol('IPaymentGateway');

@Injectable()
export class PaymentService {
  constructor(
    @Inject(PAYMENT_REPOSITORY)
    private readonly paymentRepository: IPaymentRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(PAYMENT_GATEWAY)
    private readonly paymentGateway: IPaymentGateway,
  ) {}

  async createPayment(userId: string, dto: CreatePaymentDto): Promise<Payment> {
    // 결제 금액 정책 검증
    const validation = validatePaymentAmount(dto.amount, dto.currency);
    if (!validation.valid) {
      throw new BusinessError('VALIDATION_ERROR', validation.errors.join(', '));
    }

    const createPaymentUseCase = new CreatePaymentUseCase(
      this.paymentRepository,
      this.userRepository,
      { generate: () => uuidv4() },
    );

    const result = await createPaymentUseCase.execute({
      userId,
      orderId: dto.orderId,
      amount: dto.amount,
      currency: dto.currency,
      description: dto.description,
      metadata: dto.metadata,
    });

    if (result.isFailure) {
      throw result.error;
    }

    return result.value;
  }

  async processPayment(dto: ProcessPaymentDto): Promise<Payment> {
    const processPaymentUseCase = new ProcessPaymentUseCase(
      this.paymentRepository,
      this.paymentGateway,
    );

    const result = await processPaymentUseCase.execute({
      paymentId: dto.paymentId,
      method: dto.method,
      gatewayPaymentId: dto.gatewayPaymentId,
      gatewayResponse: dto.gatewayResponse,
    });

    if (result.isFailure) {
      throw result.error;
    }

    return result.value;
  }

  async cancelPayment(paymentId: string, dto: CancelPaymentDto): Promise<Payment> {
    const cancelPaymentUseCase = new CancelPaymentUseCase(this.paymentRepository);

    const result = await cancelPaymentUseCase.execute({
      paymentId,
      reason: dto.reason,
    });

    if (result.isFailure) {
      throw result.error;
    }

    return result.value;
  }

  async refundPayment(paymentId: string, dto: RefundPaymentDto): Promise<Payment> {
    const refundPaymentUseCase = new RefundPaymentUseCase(
      this.paymentRepository,
      this.paymentGateway,
    );

    const result = await refundPaymentUseCase.execute({
      paymentId,
      amount: dto.amount,
      reason: dto.reason,
    });

    if (result.isFailure) {
      throw result.error;
    }

    return result.value;
  }

  async getPayment(paymentId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findById(paymentId);

    if (!payment) {
      throw new BusinessError('PAYMENT_NOT_FOUND', '결제 정보를 찾을 수 없습니다');
    }

    return payment;
  }

  async getPaymentByOrderId(orderId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findByOrderId(orderId);

    if (!payment) {
      throw new BusinessError('PAYMENT_NOT_FOUND', '결제 정보를 찾을 수 없습니다');
    }

    return payment;
  }

  async getUserPayments(userId: string, params: PaginationParams): Promise<PaginatedResult<Payment>> {
    return this.paymentRepository.findByUserId(userId, params);
  }
}
