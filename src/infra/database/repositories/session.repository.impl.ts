import { Injectable } from '@nestjs/common';
import { ISessionRepository, Session, CreateSessionParams, UUID } from '@/core';
import { PrismaService } from '../prisma.service';

@Injectable()
export class SessionRepositoryImpl implements ISessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: UUID): Promise<Session | null> {
    const session = await this.prisma.session.findUnique({ where: { id } });
    return session ? this.mapToEntity(session) : null;
  }

  async findByToken(token: string): Promise<Session | null> {
    const session = await this.prisma.session.findUnique({ where: { token } });
    return session ? this.mapToEntity(session) : null;
  }

  async findByUserId(userId: UUID): Promise<Session[]> {
    const sessions = await this.prisma.session.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return sessions.map(this.mapToEntity);
  }

  async create(params: CreateSessionParams): Promise<Session> {
    const session = await this.prisma.session.create({
      data: {
        id: params.id,
        userId: params.userId,
        token: params.token,
        userAgent: params.userAgent,
        ipAddress: params.ipAddress,
        expiresAt: params.expiresAt,
        lastAccessAt: new Date(),
      },
    });
    return this.mapToEntity(session);
  }

  async updateLastAccess(id: UUID): Promise<void> {
    await this.prisma.session.update({
      where: { id },
      data: { lastAccessAt: new Date() },
    });
  }

  async delete(id: UUID): Promise<void> {
    await this.prisma.session.delete({ where: { id } });
  }

  async deleteAllByUserId(userId: UUID): Promise<void> {
    await this.prisma.session.deleteMany({ where: { userId } });
  }

  async deleteExpired(): Promise<number> {
    const result = await this.prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    return result.count;
  }

  private mapToEntity(data: {
    id: string;
    userId: string;
    token: string;
    userAgent: string | null;
    ipAddress: string | null;
    expiresAt: Date;
    createdAt: Date;
    lastAccessAt: Date;
  }): Session {
    return {
      id: data.id,
      userId: data.userId,
      token: data.token,
      userAgent: data.userAgent || undefined,
      ipAddress: data.ipAddress || undefined,
      expiresAt: data.expiresAt,
      createdAt: data.createdAt,
      lastAccessAt: data.lastAccessAt,
    };
  }
}
