/**
 * 알림 서비스 인터페이스
 * 이메일, SMS, 푸시 알림 등을 추상화
 */

export interface INotificationService {
  sendEmail(params: SendEmailParams): Promise<NotificationResult>;
  sendSms?(params: SendSmsParams): Promise<NotificationResult>;
}

export interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
  html?: string;
}

export interface SendSmsParams {
  to: string;
  message: string;
}

export interface NotificationResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export const NOTIFICATION_SERVICE = Symbol('INotificationService');
