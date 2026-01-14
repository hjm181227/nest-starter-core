import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { UserRepositoryImpl } from './repositories/user.repository.impl';
import { SessionRepositoryImpl } from './repositories/session.repository.impl';
import { PaymentRepositoryImpl } from './repositories/payment.repository.impl';
import { USER_REPOSITORY, SESSION_REPOSITORY, PAYMENT_REPOSITORY } from '@/core';

@Global()
@Module({
  providers: [
    PrismaService,
    {
      provide: USER_REPOSITORY,
      useClass: UserRepositoryImpl,
    },
    {
      provide: SESSION_REPOSITORY,
      useClass: SessionRepositoryImpl,
    },
    {
      provide: PAYMENT_REPOSITORY,
      useClass: PaymentRepositoryImpl,
    },
  ],
  exports: [PrismaService, USER_REPOSITORY, SESSION_REPOSITORY, PAYMENT_REPOSITORY],
})
export class DatabaseModule {}
