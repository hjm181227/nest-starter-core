import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { BusinessError, SystemError, isBusinessError, isSystemError } from '@/core';

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  timestamp: string;
  path: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status: number;
    let errorResponse: ErrorResponse;

    if (isBusinessError(exception)) {
      status = this.getHttpStatusFromBusinessError(exception);
      errorResponse = {
        success: false,
        error: {
          code: exception.code,
          message: exception.message,
          details: exception.details,
        },
        timestamp: new Date().toISOString(),
        path: request.url,
      };
    } else if (isSystemError(exception)) {
      this.logger.error(`System error: ${exception.code}`, exception.cause?.stack);
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorResponse = {
        success: false,
        error: {
          code: exception.code,
          message: '시스템 오류가 발생했습니다',
        },
        timestamp: new Date().toISOString(),
        path: request.url,
      };
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      errorResponse = {
        success: false,
        error: {
          code: this.getErrorCodeFromStatus(status),
          message:
            typeof exceptionResponse === 'string'
              ? exceptionResponse
              : (exceptionResponse as { message?: string }).message || '요청 처리에 실패했습니다',
        },
        timestamp: new Date().toISOString(),
        path: request.url,
      };
    } else {
      this.logger.error('Unexpected error:', exception);
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorResponse = {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: '예기치 않은 오류가 발생했습니다',
        },
        timestamp: new Date().toISOString(),
        path: request.url,
      };
    }

    response.status(status).json(errorResponse);
  }

  private getHttpStatusFromBusinessError(error: BusinessError): number {
    switch (error.code) {
      case 'INVALID_CREDENTIALS':
      case 'INVALID_PASSWORD':
      case 'TOKEN_EXPIRED':
      case 'TOKEN_INVALID':
      case 'SESSION_EXPIRED':
        return HttpStatus.UNAUTHORIZED;
      case 'UNAUTHORIZED':
      case 'FORBIDDEN':
        return HttpStatus.FORBIDDEN;
      case 'USER_NOT_FOUND':
      case 'PAYMENT_NOT_FOUND':
      case 'NOT_FOUND':
        return HttpStatus.NOT_FOUND;
      case 'USER_ALREADY_EXISTS':
      case 'ALREADY_EXISTS':
      case 'PAYMENT_ALREADY_COMPLETED':
      case 'PAYMENT_ALREADY_CANCELLED':
        return HttpStatus.CONFLICT;
      case 'VALIDATION_ERROR':
      case 'INVALID_PAYMENT_AMOUNT':
      case 'REFUND_AMOUNT_EXCEEDED':
        return HttpStatus.BAD_REQUEST;
      case 'PAYMENT_FAILED':
      case 'REFUND_FAILED':
        return HttpStatus.UNPROCESSABLE_ENTITY;
      default:
        return HttpStatus.BAD_REQUEST;
    }
  }

  private getErrorCodeFromStatus(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'UNPROCESSABLE_ENTITY';
      default:
        return 'INTERNAL_ERROR';
    }
  }
}
