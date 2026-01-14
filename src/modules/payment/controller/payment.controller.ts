import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PaymentService } from '../service/payment.service';
import {
  CreatePaymentDto,
  ProcessPaymentDto,
  CancelPaymentDto,
  RefundPaymentDto,
  PaymentQueryDto,
} from '../dto/payment.dto';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorator/current-user.decorator';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPayment(
    @CurrentUser() user: { id: string },
    @Body() dto: CreatePaymentDto,
  ) {
    return this.paymentService.createPayment(user.id, dto);
  }

  @Post('process')
  @HttpCode(HttpStatus.OK)
  async processPayment(@Body() dto: ProcessPaymentDto) {
    return this.paymentService.processPayment(dto);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancelPayment(@Param('id') id: string, @Body() dto: CancelPaymentDto) {
    return this.paymentService.cancelPayment(id, dto);
  }

  @Post(':id/refund')
  @HttpCode(HttpStatus.OK)
  async refundPayment(@Param('id') id: string, @Body() dto: RefundPaymentDto) {
    return this.paymentService.refundPayment(id, dto);
  }

  @Get('me')
  async getMyPayments(
    @CurrentUser() user: { id: string },
    @Query() query: PaymentQueryDto,
  ) {
    return this.paymentService.getUserPayments(user.id, {
      page: query.page || 1,
      limit: query.limit || 20,
    });
  }

  @Get(':id')
  async getPayment(@Param('id') id: string) {
    return this.paymentService.getPayment(id);
  }

  @Get('order/:orderId')
  async getPaymentByOrderId(@Param('orderId') orderId: string) {
    return this.paymentService.getPaymentByOrderId(orderId);
  }
}
