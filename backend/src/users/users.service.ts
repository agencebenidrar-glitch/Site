import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(data: CreateUserData): Promise<User> {
    const existing = await this.usersRepository.findOne({
      where: { email: data.email },
    });
    if (existing) throw new ConflictException('Email déjà utilisé');

    const hashed = await bcrypt.hash(data.password, 10);

    const user = this.usersRepository.create({
      name: data.name,
      email: data.email,
      password: hashed,
      phone: data.phone,
      address: data.address,
    });

    return this.usersRepository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Utilisateur non trouvé');
    return user;
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      select: ['id', 'name', 'email', 'role', 'phone', 'createdAt'],
    });
  }

  async updateRole(id: string, role: string): Promise<User> {
    const user = await this.findById(id);
    user.role = role as any;
    return this.usersRepository.save(user);
  }

  async generateResetToken(email: string): Promise<{ token: string; user: User } | null> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) return null;

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 3600000); // 1 heure

    user.resetToken = token;
    user.resetTokenExpiry = expiry;
    await this.usersRepository.save(user);

    return { token, user };
  }

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    const user = await this.usersRepository.findOne({
      where: { resetToken: token },
    });

    if (!user) return false;
    if (!user.resetTokenExpiry || new Date() > user.resetTokenExpiry) return false;

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetToken = null as any;
    user.resetTokenExpiry = null as any;
    await this.usersRepository.save(user);

    return true;
  }

  

  async deleteAccount(userId: string): Promise<void> {
    // Anonymiser les réservations (obligation légale de conserver 5 ans)
    await this.usersRepository.manager.query(
      `UPDATE bookings SET "userId" = NULL WHERE "userId" = $1`,
      [userId]
    );
    // Supprimer le compte
    await this.usersRepository.delete(userId);
  }

  async exportMyData(userId: string): Promise<any> {
    const user = await this.findById(userId);
    const bookings = await this.usersRepository.manager.query(
      `SELECT * FROM bookings WHERE "userId" = $1 ORDER BY "createdAt" DESC`,
      [userId]
    );

    return {
      exportDate: new Date().toISOString(),
      exportedBy: 'BENI DRAR SARL — conformément au RGPD Art. 20',
      personalData: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
      },
      reservations: bookings.map((b: any) => ({
        id: b.id,
        weight: b.weight,
        price: b.price,
        status: b.status,
        pickupType: b.pickupType,
        deliveryType: b.deliveryType,
        pickupAddress: b.pickupAddress,
        deliveryAddress: b.deliveryAddress,
        createdAt: b.createdAt,
      })),
    };
  }
}