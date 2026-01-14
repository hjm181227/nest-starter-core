import {
  CreatePaymentUseCase,
  CancelPaymentUseCase,
  IPaymentRepository,
  IUserRepository,
  Payment,
  PaymentStatus,
  User,
  UserRole,
  UserStatus,
  BusinessError,
} from '@/core';

describe('CreatePaymentUseCase', () => {
  let createPaymentUseCase: CreatePaymentUseCase;
  let mockPaymentRepository: jest.Mocked<IPaymentRepository>;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let mockIdGenerator: { generate: jest.Mock };

  const mockUser: User = {
    id: 'user-123',
    email: 'test@example.com',
    passwordHash: 'hashed',
    name: 'Test User',
    role: UserRole.USER,
    status: UserStatus.ACTIVE,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    mockPaymentRepository = {
      findById: jest.fn(),
      findByOrderId: jest.fn(),
      findByGatewayPaymentId: jest.fn(),
      findAll: jest.fn(),
      findByUserId: jest.fn(),
      create: jest.fn(),
      updateStatus: jest.fn(),
      updateRefundedAmount: jest.fn(),
    };

    mockUserRepository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      updateLastLogin: jest.fn(),
      existsByEmail: jest.fn(),
    };

    mockIdGenerator = {
      generate: jest.fn().mockReturnValue('payment-123'),
    };

    createPaymentUseCase = new CreatePaymentUseCase(
      mockPaymentRepository,
      mockUserRepository,
      mockIdGenerator,
    );
  });

  it('should create payment successfully', async () => {
    mockUserRepository.findById.mockResolvedValue(mockUser);
    mockPaymentRepository.findByOrderId.mockResolvedValue(null);

    const mockPayment: Payment = {
      id: 'payment-123',
      userId: mockUser.id,
      orderId: 'order-123',
      amount: 10000,
      currency: 'KRW',
      status: PaymentStatus.PENDING,
      refundedAmount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockPaymentRepository.create.mockResolvedValue(mockPayment);

    const result = await createPaymentUseCase.execute({
      userId: mockUser.id,
      orderId: 'order-123',
      amount: 10000,
    });

    expect(result.isSuccess).toBe(true);
    if (result.isSuccess) {
      expect(result.value.orderId).toBe('order-123');
      expect(result.value.amount).toBe(10000);
    }
  });

  it('should fail with invalid amount', async () => {
    const result = await createPaymentUseCase.execute({
      userId: 'user-123',
      orderId: 'order-123',
      amount: 0,
    });

    expect(result.isFailure).toBe(true);
    if (result.isFailure) {
      expect(result.error.code).toBe('INVALID_PAYMENT_AMOUNT');
    }
  });

  it('should fail when user not found', async () => {
    mockUserRepository.findById.mockResolvedValue(null);

    const result = await createPaymentUseCase.execute({
      userId: 'non-existent',
      orderId: 'order-123',
      amount: 10000,
    });

    expect(result.isFailure).toBe(true);
    if (result.isFailure) {
      expect(result.error.code).toBe('USER_NOT_FOUND');
    }
  });
});

describe('CancelPaymentUseCase', () => {
  let cancelPaymentUseCase: CancelPaymentUseCase;
  let mockPaymentRepository: jest.Mocked<IPaymentRepository>;

  beforeEach(() => {
    mockPaymentRepository = {
      findById: jest.fn(),
      findByOrderId: jest.fn(),
      findByGatewayPaymentId: jest.fn(),
      findAll: jest.fn(),
      findByUserId: jest.fn(),
      create: jest.fn(),
      updateStatus: jest.fn(),
      updateRefundedAmount: jest.fn(),
    };

    cancelPaymentUseCase = new CancelPaymentUseCase(mockPaymentRepository);
  });

  it('should cancel pending payment', async () => {
    const pendingPayment: Payment = {
      id: 'payment-123',
      userId: 'user-123',
      orderId: 'order-123',
      amount: 10000,
      currency: 'KRW',
      status: PaymentStatus.PENDING,
      refundedAmount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockPaymentRepository.findById.mockResolvedValue(pendingPayment);
    mockPaymentRepository.updateStatus.mockResolvedValue({
      ...pendingPayment,
      status: PaymentStatus.CANCELLED,
    });

    const result = await cancelPaymentUseCase.execute({
      paymentId: 'payment-123',
      reason: 'Customer request',
    });

    expect(result.isSuccess).toBe(true);
  });

  it('should not cancel completed payment', async () => {
    const completedPayment: Payment = {
      id: 'payment-123',
      userId: 'user-123',
      orderId: 'order-123',
      amount: 10000,
      currency: 'KRW',
      status: PaymentStatus.COMPLETED,
      refundedAmount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockPaymentRepository.findById.mockResolvedValue(completedPayment);

    const result = await cancelPaymentUseCase.execute({
      paymentId: 'payment-123',
    });

    expect(result.isFailure).toBe(true);
    if (result.isFailure) {
      expect(result.error.code).toBe('PAYMENT_ALREADY_COMPLETED');
    }
  });
});
