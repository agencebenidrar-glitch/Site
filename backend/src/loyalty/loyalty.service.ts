import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoyaltyTransaction, LoyaltyTransactionType } from './loyalty.entity';
import { User } from '../users/user.entity';

export const POINTS_PER_KG = 1;
export const POINTS_FOR_DISCOUNT = 100;
export const DISCOUNT_VALUE = 5;

@Injectable()
export class LoyaltyService {
  constructor(
    @InjectRepository(LoyaltyTransaction)
    private transactionsRepo: Repository<LoyaltyTransaction>,
    @InjectRepository(User)
    private usersRepo: Repository<User>,
  ) {}

  async getBalance(userId: string): Promise<number> {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    return user?.loyaltyPoints || 0;
  }

  async getHistory(userId: string): Promise<LoyaltyTransaction[]> {
    return this.transactionsRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async earnPoints(userId: string, weight: number, bookingId: string): Promise<number> {
    const points = Math.floor(weight * POINTS_PER_KG);
    if (points <= 0) return 0;

    await this.transactionsRepo.save(this.transactionsRepo.create({
      userId,
      points,
      type: LoyaltyTransactionType.EARNED,
      description: `${weight} kg transportés`,
      bookingId,
    }));

    await this.usersRepo.increment({ id: userId }, 'loyaltyPoints', points);
    return points;
  }

  async redeemPoints(userId: string, pointsToRedeem: number): Promise<{ success: boolean; discount: number; message: string }> {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) return { success: false, discount: 0, message: 'Utilisateur introuvable' };

    if (user.loyaltyPoints < pointsToRedeem) {
      return { success: false, discount: 0, message: `Vous n\'avez que ${user.loyaltyPoints} points` };
    }

    if (pointsToRedeem < POINTS_FOR_DISCOUNT) {
      return { success: false, discount: 0, message: `Minimum ${POINTS_FOR_DISCOUNT} points requis` };
    }

    const discountSets = Math.floor(pointsToRedeem / POINTS_FOR_DISCOUNT);
    const discount = discountSets * DISCOUNT_VALUE;
    const pointsUsed = discountSets * POINTS_FOR_DISCOUNT;

    await this.transactionsRepo.save(this.transactionsRepo.create({
      userId,
      points: -pointsUsed,
      type: LoyaltyTransactionType.REDEEMED,
      description: `Réduction de ${discount}€ appliquée`,
    }));

    await this.usersRepo.decrement({ id: userId }, 'loyaltyPoints', pointsUsed);

    return { success: true, discount, message: `${discount}€ de réduction appliquée !` };
  }

  async addBonusPoints(userId: string, points: number, description: string): Promise<void> {
    await this.transactionsRepo.save(this.transactionsRepo.create({
      userId, points,
      type: LoyaltyTransactionType.BONUS,
      description,
    }));
    await this.usersRepo.increment({ id: userId }, 'loyaltyPoints', points);
  }

  getLevelInfo(points: number): { level: string; icon: string; color: string; nextLevel: string; nextPoints: number; progress: number } {
    if (points >= 1000) return { level: 'Platine', icon: '💎', color: '#7c3aed', nextLevel: 'Maximum', nextPoints: 1000, progress: 100 };
    if (points >= 500) return { level: 'Or', icon: '🥇', color: '#d97706', nextLevel: 'Platine', nextPoints: 1000, progress: Math.round((points - 500) / 5) };
    if (points >= 200) return { level: 'Argent', icon: '🥈', color: '#6b7280', nextLevel: 'Or', nextPoints: 500, progress: Math.round((points - 200) / 3) };
    return { level: 'Bronze', icon: '🥉', color: '#b45309', nextLevel: 'Argent', nextPoints: 200, progress: Math.round(points / 2) };
  }
}