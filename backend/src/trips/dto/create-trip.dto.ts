import { IsString, IsNumber, IsDateString, IsOptional, IsEnum, Min } from 'class-validator';
import { TripDirection } from '../trips.entity';

export class CreateTripDto {
  @IsString()
  departure: string;

  @IsString()
  destination: string;

  @IsEnum(TripDirection)
  @IsOptional()
  direction?: TripDirection;

  @IsDateString()
  departureDate: string;

  @IsNumber()
  @Min(1)
  maxCapacity: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  driverId?: string;
}