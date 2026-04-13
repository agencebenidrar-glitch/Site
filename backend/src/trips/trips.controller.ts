import { Controller, Get, Post, Patch, Body, Param, UseGuards, Res } from '@nestjs/common';
import { TripsService } from './trips.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { TripStatus } from './trips.entity';
import type { Response } from 'express';

@Controller('trips')
export class TripsController {
  constructor(private tripsService: TripsService) {}

  @Get('upcoming')
  findUpcoming() {
    return this.tripsService.findUpcoming();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  create(@Body() dto: CreateTripDto) {
    return this.tripsService.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  findAll() {
    return this.tripsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  findOne(@Param('id') id: string) {
    return this.tripsService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: TripStatus,
  ) {
    return this.tripsService.updateStatus(id, status);
  }

  @Get(':id/manifest')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'driver')
  async downloadManifest(
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const pdfBuffer = await this.tripsService.generateManifest(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="manifeste-${id.slice(0, 8).toUpperCase()}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.end(pdfBuffer);
  }
}