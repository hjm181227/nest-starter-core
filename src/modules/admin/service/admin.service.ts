import { Injectable, Inject } from '@nestjs/common';
import {
  GetUsersUseCase,
  UpdateUserStatusUseCase,
  GetPaymentsUseCase,
  IUserRepository,
  IPaymentRepository,
  USER_REPOSITORY,
  PAYMENT_REPOSITORY,
  User,
  Payment,
  PaginatedResult,
  UserStatus,
  PaymentStatus,
} from '@/core';
import { GetUsersQueryDto, UpdateUserStatusDto, GetPaymentsQueryDto } from '../dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(PAYMENT_REPOSITORY)
    private readonly paymentRepository: IPaymentRepository,
  ) {}

  async getUsers(query: GetUsersQueryDto): Promise<PaginatedResult<User>> {
    const getUsersUseCase = new GetUsersUseCase(this.userRepository);

    const result = await getUsersUseCase.execute({
      page: query.page || 1,
      limit: query.limit || 20,
      status: query.status,
      role: query.role,
      search: query.search,
    });

    return result.value;
  }

  async getUserById(userId: string): Promise<User | null> {
    return this.userRepository.findById(userId);
  }

  async updateUserStatus(
    targetUserId: string,
    dto: UpdateUserStatusDto,
    actorUserId: string,
  ): Promise<User> {
    const updateUserStatusUseCase = new UpdateUserStatusUseCase(this.userRepository);

    const result = await updateUserStatusUseCase.execute({
      targetUserId,
      status: dto.status,
      actorUserId,
    });

    if (result.isFailure) {
      throw result.error;
    }

    return result.value;
  }

  async getPayments(query: GetPaymentsQueryDto): Promise<PaginatedResult<Payment>> {
    const getPaymentsUseCase = new GetPaymentsUseCase(this.paymentRepository);

    const result = await getPaymentsUseCase.execute({
      page: query.page || 1,
      limit: query.limit || 20,
      userId: query.userId,
      status: query.status,
      method: query.method,
      dateRange:
        query.fromDate && query.toDate
          ? {
              from: new Date(query.fromDate),
              to: new Date(query.toDate),
            }
          : undefined,
      search: query.search,
    });

    return result.value;
  }

  async getDashboardStats() {
    const [users, payments] = await Promise.all([
      this.userRepository.findAll({ page: 1, limit: 1 }),
      this.paymentRepository.findAll({ page: 1, limit: 1 }),
    ]);

    // 완료된 결제 조회
    const completedPayments = await this.paymentRepository.findAll({
      page: 1,
      limit: 10000,
      status: PaymentStatus.COMPLETED,
    });

    const totalRevenue = completedPayments.data.reduce((sum, p) => sum + p.amount - p.refundedAmount, 0);

    // 오늘 매출 계산
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayPayments = completedPayments.data.filter(
      (p) => p.paidAt && new Date(p.paidAt) >= today,
    );
    const todayRevenue = todayPayments.reduce((sum, p) => sum + p.amount - p.refundedAmount, 0);

    // 활성 사용자 수
    const activeUsers = await this.userRepository.findAll({
      page: 1,
      limit: 1,
      status: UserStatus.ACTIVE,
    });

    return {
      totalUsers: users.total,
      activeUsers: activeUsers.total,
      totalPayments: payments.total,
      completedPayments: completedPayments.total,
      totalRevenue,
      todayRevenue,
    };
  }
}
