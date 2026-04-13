import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';

export enum PassengerTripStatus {
  OPEN = 'OPEN',
  FULL = 'FULL',
  DEPARTED = 'DEPARTED',
  CANCELLED = 'CANCELLED',
}

@Entity('passenger_trips')
export class PassengerTrip {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  departure: string;

  @Column()
  destination: string;

  @Column({ type: 'enum', enum: ['france_to_morocco', 'morocco_to_france'] })
  direction: string;

  @Column({ type: 'timestamp' })
  departureDate: Date;

  @Column({ type: 'int' })
  totalSeats: number;

  @Column({ type: 'int', default: 0 })
  bookedSeats: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  pricePerSeat: number;

  @Column({ nullable: true })
  departureAddress: string;

  @Column({ nullable: true })
  arrivalAddress: string;

  @Column({ nullable: true })
  notes: string;

  @Column({ type: 'enum', enum: PassengerTripStatus, default: PassengerTripStatus.OPEN })
  status: PassengerTripStatus;

  @CreateDateColumn()
  createdAt: Date;
}