import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassengerTrip } from './passenger-trip.entity';
import { PassengerBooking } from './passenger-booking.entity';
import { PassengerTripsService } from './passenger-trips.service';
import { PassengerTripsController } from './passenger-trips.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PassengerTrip, PassengerBooking])],
  providers: [PassengerTripsService],
  controllers: [PassengerTripsController],
})
export class PassengerTripsModule {}