import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('settings')
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get('pricing')
  async getPricing() {
    return this.settingsService.getPricing();
  }

  @Patch('pricing')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updatePricing(@Body() body: {
    pricePerKg?: number;
    pickupFee?: number;
    deliveryFee?: number;
  }) {
    if (body.pricePerKg !== undefined)
      await this.settingsService.set('price_per_kg', String(body.pricePerKg));
    if (body.pickupFee !== undefined)
      await this.settingsService.set('pickup_fee', String(body.pickupFee));
    if (body.deliveryFee !== undefined)
      await this.settingsService.set('delivery_fee', String(body.deliveryFee));
    return this.settingsService.getPricing();
  }




  @Get('services')
  async getServices() {
    return this.settingsService.getServices();
  }

  @Patch('services')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateServices(@Body() body: {
    pickupEnabled?: boolean;
    deliveryEnabled?: boolean;
  }) {
    return this.settingsService.updateServices(body);
  }
}