import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from './booking.entity';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { UsersModule } from '../users/users.module';
import { PromosModule } from '../promos/promos.module';
import { TripsModule } from '../trips/trips.module';

@Module({
  imports: [TypeOrmModule.forFeature([Booking]), UsersModule, PromosModule, TripsModule],
  providers: [BookingsService],
  controllers: [BookingsController],
})
export class BookingsModule {}