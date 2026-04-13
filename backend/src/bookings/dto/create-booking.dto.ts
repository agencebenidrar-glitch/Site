import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PickupType, DeliveryType } from '../booking.entity';

export class CreateBookingDto {
  @IsNumber()
  @Min(1)
  weight: number;

  @IsEnum(PickupType)
  pickupType: PickupType;

  @IsEnum(DeliveryType)
  deliveryType: DeliveryType;

  @IsOptional()
  @IsString()
  pickupAddress?: string;

  @IsOptional()
  @IsString()
  pickupDate?: Date;

  @IsOptional()
  @IsString()
  deliveryAddress?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  promoCode?: string;

  @IsOptional()
  @IsString()
  tripId?: string;
}