import { Injectable } from '@nestjs/common';
import {
  IUserRepository,
  User,
  UserStatus,
  UserRole,
  CreateUserParams,
  UpdateUserParams,
  UserFindAllParams,
  PaginatedResult,
  UUID,
  Email,
} from '@/core';
import { PrismaService } from '../prisma.service';

@Injectable()
export class UserRepositoryImpl implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: UUID): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    return user ? this.mapToEntity(user) : null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    return user ? this.mapToEntity(user) : null;
  }

  async findAll(params: UserFindAllParams): Promise<PaginatedResult<User>> {
    const { page, limit, status, role, search } = params;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(role && { role }),
      ...(search && {
        OR: [
          { email: { contains: search, mode: 'insensitive' as const } },
          { name: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: data.map(this.mapToEntity),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async create(params: CreateUserParams & { id: UUID }): Promise<User> {
    const user = await this.prisma.user.create({
      data: {
        id: params.id,
        email: params.email,
        passwordHash: params.passwordHash,
        name: params.name,
        role: params.role || UserRole.USER,
        status: UserStatus.ACTIVE,
      },
    });
    return this.mapToEntity(user);
  }

  async update(id: UUID, params: UpdateUserParams): Promise<User> {
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...(params.name && { name: params.name }),
        ...(params.role && { role: params.role }),
        ...(params.status && { status: params.status }),
        ...(params.metadata && { metadata: params.metadata }),
        updatedAt: new Date(),
      },
    });
    return this.mapToEntity(user);
  }

  async delete(id: UUID): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.DELETED },
    });
  }

  async updateLastLogin(id: UUID): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }

  async existsByEmail(email: Email): Promise<boolean> {
    const count = await this.prisma.user.count({ where: { email } });
    return count > 0;
  }

  private mapToEntity(data: {
    id: string;
    email: string;
    passwordHash: string;
    name: string;
    role: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    lastLoginAt: Date | null;
    metadata: unknown;
  }): User {
    return {
      id: data.id,
      email: data.email,
      passwordHash: data.passwordHash,
      name: data.name,
      role: data.role as UserRole,
      status: data.status as UserStatus,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
      lastLoginAt: data.lastLoginAt || undefined,
      metadata: data.metadata as Record<string, unknown> | undefined,
    };
  }
}
