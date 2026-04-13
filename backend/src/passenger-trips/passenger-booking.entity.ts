import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { PassengerTrip } from './passenger-trip.entity';
import { User } from '../users/user.entity';

export enum PassengerBookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
}

@Entity('passenger_bookings')
export class PassengerBooking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PassengerTrip)
  @JoinColumn({ name: 'tripId' })
  trip: PassengerTrip;

  @Column()
  tripId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  // Pour passagers sans compte
  @Column({ nullable: true })
  passengerName: string;

  @Column({ nullable: true })
  passengerPhone: string;

  @Column({ nullable: true })
  passengerEmail: string;

  @Column({ nullable: true })
  passengerIdNumber: string;

  @Column({ type: 'int', default: 1 })
  seats: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @Column({ type: 'enum', enum: PassengerBookingStatus, default: PassengerBookingStatus.PENDING })
  status: PassengerBookingStatus;

  @Column({ default: 'unpaid' })
  paymentStatus: string;

  @Column({ nullable: true })
  stripePaymentIntentId: string;

  @CreateDateColumn()
  createdAt: Date;
}