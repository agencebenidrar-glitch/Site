import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus, PickupType, DeliveryType } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { MailService } from '../mail/mail.service';
import { UsersService } from '../users/users.service';
import { PromosService } from '../promos/promos.service';
import { TripsService } from '../trips/trips.service';
import * as QRCode from 'qrcode';
import { randomBytes } from 'crypto';
import { SettingsService } from '../settings/settings.service';

const PDFDocument = require('pdfkit');

@Injectable()
export class BookingsService {
  private readonly PRICE_PER_KG = 2;
  private readonly PICKUP_FEE = 15;
  private readonly DELIVERY_FEE = 10;

  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    private mailService: MailService,
    private usersService: UsersService,
    private promosService: PromosService,
    private tripsService: TripsService,
    private settingsService: SettingsService,
  ) {}

  





  private async calculatePriceAsync(
    weight: number,
    pickupType: string,
    deliveryType: string,
  ): Promise<number> {
    const pricing = await this.settingsService.getPricing();
    const pickupFee = pickupType === 'pickup' ? pricing.pickupFee : 0;
    const deliveryFee = deliveryType === 'home' ? pricing.deliveryFee : 0;
    return weight * pricing.pricePerKg + pickupFee + deliveryFee;
  }










  async create(userId: string, dto: CreateBookingDto): Promise<Booking> {
    let price = await this.calculatePriceAsync(dto.weight, dto.pickupType, dto.deliveryType);
    let discountAmount = 0;
    let originalPrice = price;

    if (dto.promoCode) {
      const promoResult = await this.promosService.validate(dto.promoCode, price);
      if (promoResult.valid) {
        discountAmount = promoResult.discountAmount!;
        price = promoResult.finalPrice!;
        await this.promosService.applyPromo(dto.promoCode);
      }
    }

    // Vérifier capacité du voyage
    if (dto.tripId) {
      await this.tripsService.addLoad(dto.tripId, dto.weight);
    }

    const trackingToken = randomBytes(16).toString('hex');

    const booking = this.bookingsRepository.create({
      userId,
      weight: dto.weight,
      price,
      originalPrice,
      discountAmount,
      promoCode: dto.promoCode || undefined,
      pickupType: dto.pickupType,
      deliveryType: dto.deliveryType,
      pickupAddress: dto.pickupAddress,
      pickupDate: dto.pickupDate,
      deliveryAddress: dto.deliveryAddress,
      notes: dto.notes,
      tripId: dto.tripId || undefined,
      status: BookingStatus.PENDING,
      trackingToken,
    });

    const saved = await this.bookingsRepository.save(booking) as Booking;

    try {
      const user = await this.usersService.findById(userId);
      await this.mailService.sendBookingConfirmation({
        to: user.email,
        name: user.name,
        bookingId: saved.id,
        weight: dto.weight,
        price,
        pickupType: dto.pickupType,
        deliveryType: dto.deliveryType,
        pickupAddress: dto.pickupAddress,
        deliveryAddress: dto.deliveryAddress,
      });
    } catch (e) {}

    return saved;
  }

  async findAllForUser(userId: string): Promise<Booking[]> {
    return this.bookingsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(): Promise<Booking[]> {
    return this.bookingsRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string, role: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id }, relations: ['user'],
    });
    if (!booking) throw new NotFoundException('Réservation non trouvée');
    if (role === 'client' && booking.userId !== userId) throw new ForbiddenException('Accès refusé');
    return booking;
  }

  async updateStatus(id: string, status: BookingStatus): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id }, relations: ['user'],
    });
    if (!booking) throw new NotFoundException('Réservation non trouvée');

    booking.status = status;
    const saved = await this.bookingsRepository.save(booking);

    // Email de mise à jour statut
    if (booking.user && [BookingStatus.IN_PROGRESS, BookingStatus.DELIVERED].includes(status)) {
      try {
        await this.mailService.sendStatusUpdate({
          to: booking.user.email,
          name: booking.user.name,
          bookingId: booking.id,
          weight: Number(booking.weight),
          price: Number(booking.price),
          status,
        });
      } catch (e) {}
    }

    return saved;
  }

  async generatePdf(booking: any, options?: {
    isWalkIn?: boolean;
    clientName?: string;
    clientPhone?: string;
  }): Promise<Buffer> {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const trackingUrl = `${frontendUrl}/track/${booking.trackingToken}`;
    const qrCodeDataUrl = await QRCode.toDataURL(trackingUrl, {
      width: 120,
      margin: 1,
      color: { dark: '#111827', light: '#ffffff' },
    });
    const qrImageBuffer = Buffer.from(qrCodeDataUrl.split(',')[1], 'base64');



    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks: Buffer[] = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const green = '#16a34a';
      const gray = '#6b7280';
      const dark = '#111827';

      const clientName = options?.isWalkIn
        ? (options.clientName || 'Client agence')
        : (booking.user?.name || 'Client');
      const clientContact = options?.isWalkIn
        ? (options.clientPhone || '')
        : (booking.user?.email || '');

      // Header
      doc.rect(0, 0, 595, 120).fill(green);
      doc.fillColor('#fff')
        .fontSize(24).font('Helvetica-Bold')
        .text('Beni Drar Transport', 50, 35);
      doc.fontSize(12).font('Helvetica')
        .text('France — Maroc, porte a porte', 50, 65);
      doc.fontSize(10)
        .text('agencebenidrar@gmail.com', 50, 85);

      if (options?.isWalkIn) {
        doc.fillColor('#fff').fontSize(10).font('Helvetica-Bold')
          .text('REÇU AGENCE', 450, 50);
      }

      doc.fillColor(dark)
        .fontSize(20).font('Helvetica-Bold')
        .text('Recu de reservation', 50, 145);

      doc.fillColor(gray)
        .fontSize(11).font('Helvetica')
        .text(`Reference : #${booking.id.slice(0, 8).toUpperCase()}`, 50, 172)
        .text(`Date : ${new Date(booking.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`, 50, 188);

      doc.moveTo(50, 210).lineTo(545, 210).strokeColor('#e5e7eb').stroke();

      doc.fillColor(dark).fontSize(13).font('Helvetica-Bold')
        .text('Informations client', 50, 225);

      const clientY = 248;
      doc.fillColor(gray).fontSize(10).font('Helvetica')
        .text('Nom', 50, clientY)
        .text(options?.isWalkIn ? 'Telephone' : 'Email', 50, clientY + 18);

      doc.fillColor(dark).fontSize(10).font('Helvetica')
        .text(clientName, 200, clientY)
        .text(clientContact, 200, clientY + 18);

      doc.moveTo(50, 295).lineTo(545, 295).strokeColor('#e5e7eb').stroke();

      doc.fillColor(dark).fontSize(13).font('Helvetica-Bold')
        .text('Details de la reservation', 50, 310);

      const rows = [
        ['Poids', `${booking.weight} kg`],
        ['Prise en charge', booking.pickupType === 'pickup' ? 'Ramassage a domicile' : 'Depot en agence'],
        ['Livraison', booking.deliveryType === 'home' ? 'Livraison a domicile' : 'Recuperation en agence'],
        ...(booking.pickupAddress ? [['Adresse ramassage', booking.pickupAddress]] : []),
        ...(booking.deliveryAddress ? [['Adresse livraison', booking.deliveryAddress]] : []),
        ...(booking.pickupDate ? [['Date ramassage', new Date(booking.pickupDate).toLocaleDateString('fr-FR')]] : []),
        ['Statut', booking.status === 'PENDING' ? 'En attente' : booking.status === 'IN_PROGRESS' ? 'En transit' : 'Livre'],
        ['Paiement', booking.paymentStatus === 'paid' ? 'Paye' : 'En attente'],
      ];

      let rowY = 335;
      rows.forEach(([label, value], i) => {
        if (i % 2 === 0) {
          doc.rect(50, rowY - 4, 495, 22).fill('#f9fafb');
        }
        doc.fillColor(gray).fontSize(10).font('Helvetica').text(label, 60, rowY);
        doc.fillColor(dark).fontSize(10).font('Helvetica').text(value, 250, rowY);
        rowY += 22;
      });

      const priceY = rowY + 15;
      doc.moveTo(50, priceY).lineTo(545, priceY).strokeColor('#e5e7eb').stroke();

      doc.fillColor(dark).fontSize(13).font('Helvetica-Bold')
        .text('Detail du prix', 50, priceY + 15);

      const priceRows = [
        [`${booking.weight} kg x 2€/kg`, `${Number(booking.weight) * 2}€`],
        ...(booking.pickupType === 'pickup' ? [['Ramassage domicile', '15€']] : []),
        ...(booking.deliveryType === 'home' ? [['Livraison domicile', '10€']] : []),
      ];

      let priceRowY = priceY + 40;
      priceRows.forEach(([label, value]) => {
        doc.fillColor(gray).fontSize(10).font('Helvetica').text(label, 60, priceRowY);
        doc.fillColor(dark).fontSize(10).font('Helvetica-Bold').text(value, 490, priceRowY, { align: 'right', width: 55 });
        priceRowY += 20;
      });

      doc.rect(50, priceRowY + 8, 495, 40).fill(green);
      doc.fillColor('#fff').fontSize(14).font('Helvetica-Bold')
        .text('TOTAL', 70, priceRowY + 20)
        .text(`${booking.price}€`, 490, priceRowY + 20, { align: 'right', width: 55 });

      const footerY = 760;
      doc.moveTo(50, footerY).lineTo(545, footerY).strokeColor('#e5e7eb').stroke();
      doc.fillColor(gray).fontSize(9).font('Helvetica')
        .text('Beni Drar Transport — Ce document est un recu officiel de votre reservation.', 50, footerY + 12, { align: 'center', width: 495 });


      // QR Code
      const qrY = footerY - 90;
      doc.image(qrImageBuffer, 450, qrY, { width: 80, height: 80 });
      doc.fillColor(gray).fontSize(8).font('Helvetica')
        .text('Scanner pour suivre', 450, qrY + 82, { width: 80, align: 'center' });
      


      doc.end();
    });
  }

  async getMonthlyStats(): Promise<any[]> {
    const result = await this.bookingsRepository
      .createQueryBuilder('booking')
      .select("TO_CHAR(booking.createdAt, 'YYYY-MM')", 'month')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(booking.price)', 'revenue')
      .addSelect("SUM(CASE WHEN booking.paymentStatus = 'paid' THEN booking.price ELSE 0 END)", 'paid')
      .groupBy("TO_CHAR(booking.createdAt, 'YYYY-MM')")
      .orderBy("TO_CHAR(booking.createdAt, 'YYYY-MM')", 'ASC')
      .getRawMany();
    return result;
  }

  async createWalkIn(data: {
    clientName: string;
    clientPhone: string;
    clientEmail?: string;
    weight: number;
    pickupType: string;
    deliveryType: string;
    pickupAddress?: string;
    deliveryAddress?: string;
    tripId?: string;
    notes?: string;
    paidOnSpot: boolean;
  }): Promise<any> {
    const pricePerKg = 2;
    const pickupFee = data.pickupType === 'pickup' ? 15 : 0;
    const deliveryFee = data.deliveryType === 'home' ? 10 : 0;
    const price = data.weight * pricePerKg + pickupFee + deliveryFee;

    if (data.tripId) {
      await this.tripsService.addLoad(data.tripId, data.weight);
    }

    const trackingToken = randomBytes(16).toString('hex');

    const booking = this.bookingsRepository.create({
      weight: data.weight,
      price,
      originalPrice: price,
      discountAmount: 0,
      pickupType: data.pickupType as any,
      deliveryType: data.deliveryType as any,
      pickupAddress: data.pickupAddress,
      deliveryAddress: data.deliveryAddress,
      notes: data.notes,
      tripId: data.tripId,
      status: BookingStatus.PENDING,
      paymentStatus: data.paidOnSpot ? 'paid' : 'unpaid',
      // Stocker les infos client dans les notes si pas de compte
      userId: null as any,
      trackingToken
    });

    const saved = await this.bookingsRepository.save(booking) as any;

    // Retourner avec les infos client
    return {
      ...saved,
      walkInClient: {
        name: data.clientName,
        phone: data.clientPhone,
        email: data.clientEmail,
      },
    };
  }

  async findByTrip(tripId: string): Promise<Booking[]> {
    return this.bookingsRepository.find({
      where: { tripId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }

  async trackBooking(token: string): Promise<Partial<Booking>> {
    const booking = await this.bookingsRepository.findOne({
      where: { trackingToken: token },
    });

    if (!booking) {
      throw new NotFoundException('Réservation introuvable');
    }

    return {
      trackingToken: booking.trackingToken,
      status: booking.status,
      weight: booking.weight,
      pickupType: booking.pickupType,
      deliveryType: booking.deliveryType,
      createdAt: booking.createdAt,
    };
  }
}