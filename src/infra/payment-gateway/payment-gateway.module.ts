import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MockPaymentGatewayService } from './mock-payment-gateway.service';
import { TossPaymentsGatewayService } from './toss-payments-gateway.service';
import { PAYMENT_GATEWAY } from '../../modules/payment/service/payment.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    MockPaymentGatewayService,
    TossPaymentsGatewayService,
    {
      provide: PAYMENT_GATEWAY,
      useFactory: (configService: ConfigService) => {
        const gatewayType = configService.get<string>('PAYMENT_GATEWAY_TYPE', 'mock');

        switch (gatewayType) {
          case 'toss':
            return new TossPaymentsGatewayService(configService);
          case 'mock':
          default:
            return new MockPaymentGatewayService();
        }
      },
      inject: [ConfigService],
    },
  ],
  exports: [PAYMENT_GATEWAY],
})
export class PaymentGatewayModule {}
