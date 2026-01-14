import { Injectable, Logger } from '@nestjs/common';
import {
  INotificationService,
  SendEmailParams,
  SendSmsParams,
  NotificationResult,
} from './notification.interface';

/**
 * Mock Notification Service for development and testing
 */
@Injectable()
export class MockNotificationService implements INotificationService {
  private readonly logger = new Logger(MockNotificationService.name);

  async sendEmail(params: SendEmailParams): Promise<NotificationResult> {
    this.logger.log(`[Mock] Sending email to: ${params.to}`);
    this.logger.debug(`Subject: ${params.subject}`);
    this.logger.debug(`Body: ${params.body}`);

    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    return {
      success: true,
      messageId: `mock_email_${Date.now()}`,
    };
  }

  async sendSms(params: SendSmsParams): Promise<NotificationResult> {
    this.logger.log(`[Mock] Sending SMS to: ${params.to}`);
    this.logger.debug(`Message: ${params.message}`);

    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    return {
      success: true,
      messageId: `mock_sms_${Date.now()}`,
    };
  }
}
