import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcryptjs';
import { MailService } from '../mail/mail.service';
import { LoyaltyService } from '../loyalty/loyalty.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
    private loyaltyService: LoyaltyService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: dto.password,
      phone: dto.phone,
      address: dto.address,
    });

    const token = this.generateToken(user.id, user.email, user.role);
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      access_token: token,
    };

    // Bonus de bienvenue
    try {
      await this.loyaltyService.addBonusPoints(user.id, 20, 'Bonus de bienvenue !');
    } catch {}
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Email ou mot de passe incorrect');

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Email ou mot de passe incorrect');

    const token = this.generateToken(user.id, user.email, user.role);
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      access_token: token,
    };
  }

  private generateToken(userId: string, email: string, role: string) {
    return this.jwtService.sign({ sub: userId, email, role });
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const result = await this.usersService.generateResetToken(email);

    if (!result) {
      return { message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' };
    }

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${result.token}`;

    await this.mailService.sendResetPassword({
      to: result.user.email,
      name: result.user.name,
      resetUrl,
    });

    return { message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' };
  }

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const success = await this.usersService.resetPassword(token, password);
    if (!success) {
      throw new BadRequestException('Lien invalide ou expiré');
    }
    return { message: 'Mot de passe réinitialisé avec succès' };
  }

  async sendContactEmail(data: { name: string; email: string; phone?: string; subject: string; message: string }) {
    await this.mailService.sendContactEmail(data);
    return { message: 'Message envoyé avec succès' };
  }
}