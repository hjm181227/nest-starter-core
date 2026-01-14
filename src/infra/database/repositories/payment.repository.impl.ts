import { Injectable } from '@nestjs/common';
import {
  IPaymentRepository,
  Payment,
  PaymentStatus,
  PaymentMethod,
  CreatePaymentParams,
  PaymentFindAllParams,
  PaginatedResult,
  PaginationParams,
  UUID,
} from '@/core';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PaymentRepositoryImpl implements IPaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: UUID): Promise<Payment | null> {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    return payment ? this.mapToEntity(payment) : null;
  }

  async findByOrderId(orderId: string): Promise<Payment | null> {
    const payment = await this.prisma.payment.findUnique({ where: { orderId } });
    return payment ? this.mapToEntity(payment) : null;
  }

  async findByGatewayPaymentId(gatewayPaymentId: string): Promise<Payment | null> {
    const payment = await this.prisma.payment.findFirst({ where: { gatewayPaymentId } });
    return payment ? this.mapToEntity(payment) : null;
  }

  async findAll(params: PaymentFindAllParams): Promise<PaginatedResult<Payment>> {
    const { page, limit, userId, status, method, dateRange, search } = params;
    const skip = (page - 1) * limit;

    const where = {
      ...(userId && { userId }),
      ...(status && { status }),
      ...(method && { method }),
      ...(dateRange && {
        createdAt: {
          gte: dateRange.from,
          lte: dateRange.to,
        },
      }),
      ...(search && {
        OR: [
          { orderId: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return {
      data: data.map(this.mapToEntity),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByUserId(userId: UUID, params: PaginationParams): Promise<PaginatedResult<Payment>> {
    return this.findAll({ ...params, userId });
  }

  async create(params: CreatePaymentParams & { id: UUID }): Promise<Payment> {
    const payment = await this.prisma.payment.create({
      data: {
        id: params.id,
        userId: params.userId,
        orderId: params.orderId,
        amount: params.amount,
        currency: params.currency || 'KRW',
        status: PaymentStatus.PENDING,
        description: params.description,
        metadata: params.metadata || {},
        refundedAmount: 0,
      },
    });
    return this.mapToEntity(payment);
  }

  async updateStatus(id: UUID, status: PaymentStatus, data?: Partial<Payment>): Promise<Payment> {
    const payment = await this.prisma.payment.update({
      where: { id },
      data: {
        status,
        ...(data?.method && { method: data.method }),
        ...(data?.gatewayPaymentId && { gatewayPaymentId: data.gatewayPaymentId }),
        ...(data?.gatewayResponse && { gatewayResponse: data.gatewayResponse }),
        ...(data?.paidAt && { paidAt: data.paidAt }),
        ...(data?.cancelledAt && { cancelledAt: data.cancelledAt }),
        ...(data?.metadata && { metadata: data.metadata }),
        ...(data?.refundedAmount !== undefined && { refundedAmount: data.refundedAmount }),
        updatedAt: new Date(),
      },
    });
    return this.mapToEntity(payment);
  }

  async updateRefundedAmount(id: UUID, refundedAmount: number): Promise<Payment> {
    const payment = await this.prisma.payment.update({
      where: { id },
      data: { refundedAmount, updatedAt: new Date() },
    });
    return this.mapToEntity(payment);
  }

  private mapToEntity(data: {
    id: string;
    userId: string;
    orderId: string;
    amount: number;
    currency: string;
    status: string;
    method: string | null;
    gatewayPaymentId: string | null;
    gatewayResponse: unknown;
    description: string | null;
    metadata: unknown;
    paidAt: Date | null;
    cancelledAt: Date | null;
    refundedAmount: number;
    createdAt: Date;
    updatedAt: Date;
  }): Payment {
    return {
      id: data.id,
      userId: data.userId,
      orderId: data.orderId,
      amount: data.amount,
      currency: data.currency,
      status: data.status as PaymentStatus,
      method: data.method as PaymentMethod | undefined,
      gatewayPaymentId: data.gatewayPaymentId || undefined,
      gatewayResponse: data.gatewayResponse as Record<string, unknown> | undefined,
      description: data.description || undefined,
      metadata: data.metadata as Record<string, unknown> | undefined,
      paidAt: data.paidAt || undefined,
      cancelledAt: data.cancelledAt || undefined,
      refundedAmount: data.refundedAmount,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }
}
