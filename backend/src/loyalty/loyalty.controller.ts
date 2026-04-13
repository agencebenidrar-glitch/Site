import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { LoyaltyService, POINTS_PER_KG, POINTS_FOR_DISCOUNT, DISCOUNT_VALUE } from './loyalty.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('loyalty')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LoyaltyController {
  constructor(private loyaltyService: LoyaltyService) {}

  @Get('me')
  async getMyLoyalty(@Request() req: any) {
    const balance = await this.loyaltyService.getBalance(req.user.id);
    const history = await this.loyaltyService.getHistory(req.user.id);
    const levelInfo = this.loyaltyService.getLevelInfo(balance);
    return {
      balance,
      history,
      levelInfo,
      config: {
        pointsPerKg: POINTS_PER_KG,
        pointsForDiscount: POINTS_FOR_DISCOUNT,
        discountValue: DISCOUNT_VALUE,
      },
    };
  }

  @Post('redeem')
  async redeem(@Request() req: any, @Body('points') points: number) {
    return this.loyaltyService.redeemPoints(req.user.id, points);
  }

  @Post('admin/bonus')
  @Roles('admin')
  async addBonus(@Body() body: { userId: string; points: number; description: string }) {
    await this.loyaltyService.addBonusPoints(body.userId, body.points, body.description);
    return { success: true };
  }
}