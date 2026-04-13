import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Promo, DiscountType } from './promo.entity';
import { CreatePromoDto } from './dto/create-promo.dto';

@Injectable()
export class PromosService {
  constructor(
    @InjectRepository(Promo)
    private promosRepository: Repository<Promo>,
  ) {}

  async create(dto: CreatePromoDto): Promise<Promo> {
    const existing = await this.promosRepository.findOne({
      where: { code: dto.code.toUpperCase() },
    });
    if (existing) throw new BadRequestException('Ce code existe déjà');

    const promo = this.promosRepository.create({
      ...dto,
      code: dto.code.toUpperCase(),
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
    });
    return this.promosRepository.save(promo);
  }

  async findAll(): Promise<Promo[]> {
    return this.promosRepository.find({ order: { createdAt: 'DESC' } });
  }

  async validate(code: string, orderAmount: number): Promise<{
    valid: boolean;
    promo?: Promo;
    discountAmount?: number;
    finalPrice?: number;
    message?: string;
  }> {
    const promo = await this.promosRepository.findOne({
      where: { code: code.toUpperCase() },
    });

    if (!promo) return { valid: false, message: 'Code promo invalide' };
    if (!promo.active) return { valid: false, message: 'Code promo désactivé' };
    if (promo.expiresAt && new Date() > promo.expiresAt) {
      return { valid: false, message: 'Code promo expiré' };
    }
    if (promo.maxUses && promo.usedCount >= promo.maxUses) {
      return { valid: false, message: 'Code promo épuisé' };
    }

    let discountAmount = 0;
    if (promo.discountType === DiscountType.PERCENTAGE) {
      discountAmount = Math.round(orderAmount * Number(promo.discountValue) / 100);
    } else {
      discountAmount = Math.min(Number(promo.discountValue), orderAmount);
    }

    const finalPrice = Math.max(0, orderAmount - discountAmount);
    return { valid: true, promo, discountAmount, finalPrice };
  }

  async applyPromo(code: string): Promise<void> {
    await this.promosRepository.increment(
      { code: code.toUpperCase() },
      'usedCount',
      1,
    );
  }

  async toggleActive(id: string): Promise<Promo> {
    const promo = await this.promosRepository.findOne({ where: { id } });
    if (!promo) throw new NotFoundException('Code promo non trouvé');
    promo.active = !promo.active;
    return this.promosRepository.save(promo);
  }

  async delete(id: string): Promise<void> {
    await this.promosRepository.delete(id);
  }
}