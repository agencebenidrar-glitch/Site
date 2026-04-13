import { IsString, IsEnum, IsNumber, IsOptional, IsBoolean, Min, Max } from 'class-validator';
import { DiscountType } from '../promo.entity';

export class CreatePromoDto {
  @IsString()
  code: string;

  @IsEnum(DiscountType)
  discountType: DiscountType;

  @IsNumber()
  @Min(1)
  discountValue: number;

  @IsOptional()
  @IsNumber()
  maxUses?: number;

  @IsOptional()
  expiresAt?: string;

  @IsOptional()
  @IsString()
  description?: string;
}