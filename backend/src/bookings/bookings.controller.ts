import { Controller, Get, Post, Patch, Body, Param, UseGuards, Request, Res, Query } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { BookingStatus } from './booking.entity';
import type { Response } from 'express';
import { Public } from 'src/auth/decorators/public.decorator';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @Post('walk-in')
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  createWalkIn(@Body() body: any) {
    return this.bookingsService.createWalkIn(body);
  }

  // Client : créer une réservation
  @Post()
  create(@Request() req, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(req.user.id, dto);
  }

  // Client : voir ses réservations
  @Get('my')
  findMine(@Request() req) {
    return this.bookingsService.findAllForUser(req.user.id);
  }

  // Admin : voir toutes les réservations
  @Get()
  @Roles('admin', 'driver')
  findAll() {
    return this.bookingsService.findAll();
  }

  // Tous : voir une réservation
  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.bookingsService.findOne(id, req.user.id, req.user.role);
  }

  // Admin / Driver : mettre à jour le statut
  @Patch(':id/status')
  @Roles('admin', 'driver')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: BookingStatus,
  ) {
    return this.bookingsService.updateStatus(id, status);
  }

  @Get(':id/pdf')
  async downloadPdf(
    @Param('id') id: string,
    @Request() req: any,
    @Res() res: Response,
    @Query('walkIn') walkIn?: string,
    @Query('clientName') clientName?: string,
    @Query('clientPhone') clientPhone?: string,
  ) {
    const booking = await this.bookingsService.findOne(id, req.user.id, req.user.role);
    const pdfBuffer = await this.bookingsService.generatePdf(booking as any, {
      isWalkIn: walkIn === 'true',
      clientName,
      clientPhone,
    });

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="recu-${id.slice(0, 8).toUpperCase()}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.end(pdfBuffer);
  }

  @Get('stats/monthly')
  @Roles('admin')
  getMonthlyStats() {
    return this.bookingsService.getMonthlyStats();
  }

  @Get('by-trip/:tripId')
  @Roles('admin', 'driver')
  findByTrip(@Param('tripId') tripId: string) {
    return this.bookingsService.findByTrip(tripId);
  }

  @Get('track/:token')
  @Public()
  async trackBooking(@Param('token') token: string) {
    return this.bookingsService.trackBooking(token);
  }

  @Post('public')
  @Public()
  async createPublic(@Body() body: any) {
    return this.bookingsService.createWalkIn({
      ...body,
      paidOnSpot: false,
    });
  }
}