import { Module, Global } from '@nestjs/common';
import { MockNotificationService } from './mock-notification.service';
import { NOTIFICATION_SERVICE } from './notification.interface';

@Global()
@Module({
  providers: [
    {
      provide: NOTIFICATION_SERVICE,
      useClass: MockNotificationService,
    },
  ],
  exports: [NOTIFICATION_SERVICE],
})
export class NotificationModule {}
