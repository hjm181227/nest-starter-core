import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../modules/auth/auth.module';
import { PaymentModule } from '../modules/payment/payment.module';
import { AdminModule } from '../modules/admin/admin.module';
import { DatabaseModule } from '../infra/database/database.module';
import { CommonModule } from '../infra/common/common.module';
import { PaymentGatewayModule } from '../infra/payment-gateway/payment-gateway.module';
import { NotificationModule } from '../infra/notification/notification.module';
import { HealthController } from './controllers/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    DatabaseModule,
    CommonModule,
    PaymentGatewayModule,
    NotificationModule,
    AuthModule,
    PaymentModule,
    AdminModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
