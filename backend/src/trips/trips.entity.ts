import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';

export enum TripStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TripDirection {
  FRANCE_TO_MOROCCO = 'france_to_morocco',
  MOROCCO_TO_FRANCE = 'morocco_to_france',
}

@Entity('trips')
export class Trip {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  departure: string;

  @Column()
  destination: string;

  @Column({ type: 'enum', enum: TripDirection, default: TripDirection.FRANCE_TO_MOROCCO })
  direction: TripDirection;

  @Column({ type: 'timestamp' })
  departureDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  maxCapacity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  currentLoad: number;

  @Column({ type: 'enum', enum: TripStatus, default: TripStatus.PLANNED })
  status: TripStatus;

  @Column({ nullable: true })
  notes: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'driverId' })
  driver: User;

  @Column({ nullable: true })
  driverId: string;

  @CreateDateColumn()
  createdAt: Date;
}