import { Controller, Get, Post, Patch, Body, Param, UseGuards, Request, Res } from '@nestjs/common';
import { PassengerTripsService } from './passenger-trips.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PassengerTripStatus } from './passenger-trip.entity';
import type { Response } from 'express';

@Controller('passenger-trips')
export class PassengerTripsController {
  constructor(private service: PassengerTripsService) {}

  // Routes publiques
  @Get('upcoming')
  findUpcoming() {
    return this.service.findUpcomingTrips();
  }

  // Routes admin
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  createTrip(@Body() body: any) {
    return this.service.createTrip(body);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  findAll() {
    return this.service.findAllTrips();
  }

  @Get('bookings/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  getAllBookings() {
    return this.service.getAllBookings();
  }

  @Get(':id/bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  getBookingsByTrip(@Param('id') id: string) {
    return this.service.getBookingsByTrip(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: PassengerTripStatus,
  ) {
    return this.service.updateTripStatus(id, status);
  }

  // Routes client
  @Post('bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  createBooking(@Body() body: any, @Request() req: any) {
    return this.service.createBooking({ ...body, userId: req.user.id });
  }

  @Get('bookings/my')
  @UseGuards(JwtAuthGuard, RolesGuard)
  getMyBookings(@Request() req: any) {
    return this.service.getMyBookings(req.user.id);
  }

  @Post('bookings/:id/payment-intent')
  @UseGuards(JwtAuthGuard, RolesGuard)
  createPaymentIntent(@Param('id') id: string, @Request() req: any) {
    return this.service.createPaymentIntent(id, req.user.id);
  }

  @Post('bookings/confirm/:paymentIntentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  confirmPayment(
    @Param('paymentIntentId') paymentIntentId: string,
    @Request() req: any,
  ) {
    return this.service.confirmPayment(paymentIntentId, req.user.id);
  }

  @Get('bookings/:id/ticket')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async downloadTicket(
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const pdfBuffer = await this.service.generateTicket(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="billet-${id.slice(0, 8).toUpperCase()}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.end(pdfBuffer);
  }
}