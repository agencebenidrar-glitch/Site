import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { TripsModule } from './trips/trips.module';
import { MailModule } from './mail/mail.module';
import { PromosModule } from './promos/promos.module';
import { User } from './users/user.entity';
import { Booking } from './bookings/booking.entity';
import { Trip } from './trips/trips.entity';
import { Promo } from './promos/promo.entity';
import { PaymentsModule } from './payments/payments.module';
import { ContactModule } from './contact/contact.module';
import { SettingsModule } from './settings/settings.module';
import { OnModuleInit } from '@nestjs/common';
import { SettingsService } from './settings/settings.service';
import { Setting } from './settings/settings.entity';
import { PassengerTripsModule } from './passenger-trips/passenger-trips.module';
import { PassengerTrip } from './passenger-trips/passenger-trip.entity';
import { PassengerBooking } from './passenger-trips/passenger-booking.entity';
import { LoyaltyModule } from './loyalty/loyalty.module';
//import { LoyaltyService } from './loyalty/loyalty.service';
import { LoyaltyTransaction } from './loyalty/loyalty.entity';
//import { LoyaltyTransactionType } from './loyalty/loyalty.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: process.env.NODE_ENV !== 'production',
      autoLoadEntities: true,
    }),
    UsersModule,
    AuthModule,
    BookingsModule,
    TripsModule,
    MailModule,
    PromosModule,
    PaymentsModule,
    ContactModule,
    SettingsModule,
    PassengerTripsModule,
    LoyaltyModule,
  ],
})

export class AppModule implements OnModuleInit {
  constructor(private settingsService: SettingsService) {}

  async onModuleInit() {
    await this.settingsService.initDefaults();
  }
}