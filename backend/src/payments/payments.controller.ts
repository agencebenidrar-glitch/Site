import { Controller, Post, Get, Param, UseGuards, Request, Req, Headers } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('create-intent/:bookingId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  createPaymentIntent(
    @Param('bookingId') bookingId: string,
    @Request() req: any,
  ) {
    return this.paymentsService.createPaymentIntent(bookingId, req.user.id);
  }

  @Get('status/:bookingId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  getStatus(
    @Param('bookingId') bookingId: string,
    @Request() req: any,
  ) {
    return this.paymentsService.getPaymentStatus(bookingId, req.user.id);
  }

  @Post('confirm/:paymentIntentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async confirm(
    @Param('paymentIntentId') paymentIntentId: string,
    @Request() req: any,
  ) {
    await this.paymentsService.confirmByPaymentIntent(paymentIntentId, req.user.id);
    return { confirmed: true };
  }

  @Post('webhook')
  async webhook(
    @Req() req: any,
    @Headers('stripe-signature') signature: string,
  ) {
    await this.paymentsService.handleWebhook(req.rawBody, signature);
    return { received: true };
  }
}