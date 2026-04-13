import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PassengerTrip, PassengerTripStatus } from './passenger-trip.entity';
import { PassengerBooking, PassengerBookingStatus } from './passenger-booking.entity';
import { MailService } from '../mail/mail.service';
import Stripe from 'stripe';
//import * as PDFDocument from 'pdfkit';
import PDFDocument from 'pdfkit';
import * as QRCode from 'qrcode';

@Injectable()
export class PassengerTripsService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(PassengerTrip)
    private tripsRepo: Repository<PassengerTrip>,
    @InjectRepository(PassengerBooking)
    private bookingsRepo: Repository<PassengerBooking>,
    private mailService: MailService,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
      apiVersion: '2026-03-25.dahlia' as any,
    });
  }

  // ===== TRIPS =====

  async createTrip(data: Partial<PassengerTrip>): Promise<PassengerTrip> {
    const trip = this.tripsRepo.create(data);
    return this.tripsRepo.save(trip);
  }

  async findAllTrips(): Promise<PassengerTrip[]> {
    return this.tripsRepo.find({ order: { departureDate: 'ASC' } });
  }

  async findUpcomingTrips(): Promise<PassengerTrip[]> {
    return this.tripsRepo.find({
      where: { status: PassengerTripStatus.OPEN },
      order: { departureDate: 'ASC' },
    });
  }

  async findTripById(id: string): Promise<PassengerTrip> {
    const trip = await this.tripsRepo.findOne({ where: { id } });
    if (!trip) throw new NotFoundException('Voyage introuvable');
    return trip;
  }

  async updateTripStatus(id: string, status: PassengerTripStatus): Promise<PassengerTrip> {
    await this.tripsRepo.update(id, { status });
    return this.findTripById(id);
  }

  // ===== BOOKINGS =====

  async createBooking(data: {
    tripId: string;
    userId?: string;
    seats: number;
    passengerName?: string;
    passengerPhone?: string;
    passengerEmail?: string;
    passengerIdNumber?: string;
  }): Promise<PassengerBooking> {
    const trip = await this.findTripById(data.tripId);

    if (trip.status !== PassengerTripStatus.OPEN) {
      throw new BadRequestException('Ce voyage n\'est plus disponible');
    }

    const available = trip.totalSeats - trip.bookedSeats;
    if (data.seats > available) {
      throw new BadRequestException(`Seulement ${available} place(s) disponible(s)`);
    }

    const totalPrice = Number(trip.pricePerSeat) * data.seats;

    const booking = this.bookingsRepo.create({
      tripId: data.tripId,
      userId: data.userId,
      seats: data.seats,
      totalPrice,
      passengerName: data.passengerName,
      passengerPhone: data.passengerPhone,
      passengerEmail: data.passengerEmail,
      passengerIdNumber: data.passengerIdNumber,
      status: PassengerBookingStatus.PENDING,
      paymentStatus: 'unpaid',
    });

    const saved = await this.bookingsRepo.save(booking);

    // Mettre à jour les places réservées
    await this.tripsRepo.update(data.tripId, {
      bookedSeats: trip.bookedSeats + data.seats,
      status: trip.bookedSeats + data.seats >= trip.totalSeats
        ? PassengerTripStatus.FULL
        : PassengerTripStatus.OPEN,
    });

    return saved;
  }

  async createPaymentIntent(bookingId: string, userId: string): Promise<{ clientSecret: string; amount: number }> {
    const booking = await this.bookingsRepo.findOne({
      where: { id: bookingId, userId },
      relations: ['trip'],
    });
    if (!booking) throw new NotFoundException('Réservation introuvable');
    if (booking.paymentStatus === 'paid') throw new BadRequestException('Déjà payé');

    if (booking.stripePaymentIntentId) {
      try {
        const existing = await this.stripe.paymentIntents.retrieve(booking.stripePaymentIntentId);
        if (existing.status !== 'succeeded' && existing.client_secret) {
          return { clientSecret: existing.client_secret, amount: Number(booking.totalPrice) };
        }
      } catch {}
    }

    const amount = Math.round(Number(booking.totalPrice) * 100);
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount,
      currency: 'eur',
      metadata: { bookingId: booking.id, userId },
      description: `Beni Drar Transport — Place voyage ${booking.trip?.departure} → ${booking.trip?.destination}`,
    });

    await this.bookingsRepo.update(bookingId, { stripePaymentIntentId: paymentIntent.id });

    return { clientSecret: paymentIntent.client_secret as string, amount: Number(booking.totalPrice) };
  }

  async confirmPayment(paymentIntentId: string, userId: string): Promise<void> {
    const booking = await this.bookingsRepo.findOne({
      where: { stripePaymentIntentId: paymentIntentId, userId },
      relations: ['trip', 'user'],
    });
    if (!booking) return;

    await this.bookingsRepo.update(booking.id, {
      paymentStatus: 'paid',
      status: PassengerBookingStatus.CONFIRMED,
    });

    // Envoyer billet par email
    const email = booking.user?.email || booking.passengerEmail;
    const name = booking.user?.name || booking.passengerName;
    if (email && name) {
      await this.sendTicketEmail(booking, name, email);
    }
  }

  async getMyBookings(userId: string): Promise<PassengerBooking[]> {
    return this.bookingsRepo.find({
      where: { userId },
      relations: ['trip'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAllBookings(): Promise<PassengerBooking[]> {
    return this.bookingsRepo.find({
      relations: ['trip', 'user'],
      order: { createdAt: 'DESC' },
    });
  }

  async getBookingsByTrip(tripId: string): Promise<PassengerBooking[]> {
    return this.bookingsRepo.find({
      where: { tripId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }

  async generateTicket(bookingId: string): Promise<Buffer> {
    const booking = await this.bookingsRepo.findOne({
      where: { id: bookingId },
      relations: ['trip', 'user'],
    });
    if (!booking) throw new NotFoundException('Réservation introuvable');
    return this.generateTicketPdf(booking);
  }

  private async generateTicketPdf(booking: PassengerBooking): Promise<Buffer> {
    const trip = booking.trip;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const qrData = `${frontendUrl}/passenger-ticket/${booking.id}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrData, { width: 120, margin: 1 });
    const qrBuffer = Buffer.from(qrCodeDataUrl.split(',')[1], 'base64');

    const passengerName = booking.user?.name || booking.passengerName || 'Passager';

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks: Buffer[] = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const green = '#16a34a';
      const dark = '#111827';
      const gray = '#6b7280';

      // Header
      doc.rect(0, 0, 595, 130).fill(green);
      doc.fillColor('#fff').fontSize(24).font('Helvetica-Bold').text('Beni Drar Transport', 50, 30);
      doc.fontSize(13).font('Helvetica').text('Billet de voyage — Passager', 50, 60);
      doc.fontSize(11).text(`${trip?.departure || ''} → ${trip?.destination || ''}`, 50, 82);
      doc.fontSize(11).text(
        trip?.departureDate
          ? new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
          : '',
        50, 100
      );

      // Badge places
      doc.rect(430, 40, 115, 60).fill('rgba(255,255,255,0.2)');
      doc.fillColor('#fff').fontSize(28).font('Helvetica-Bold').text(`${booking.seats}`, 445, 50);
      doc.fontSize(11).font('Helvetica').text(booking.seats > 1 ? 'places' : 'place', 445, 82);

      // Ref
      doc.fillColor(dark).fontSize(18).font('Helvetica-Bold').text('Billet de voyage', 50, 155);
      doc.fillColor(gray).fontSize(11).font('Helvetica')
        .text(`Référence : #${booking.id.slice(0, 8).toUpperCase()}`, 50, 180)
        .text(`Émis le : ${new Date().toLocaleDateString('fr-FR')}`, 50, 196);

      doc.moveTo(50, 220).lineTo(545, 220).strokeColor('#e5e7eb').stroke();

      // Infos passager
      doc.fillColor(dark).fontSize(13).font('Helvetica-Bold').text('Informations passager', 50, 235);
      const rows = [
        ['Nom', passengerName],
        ['Téléphone', booking.user?.phone || booking.passengerPhone || '—'],
        ['Email', booking.user?.email || booking.passengerEmail || '—'],
        ...(booking.passengerIdNumber ? [['N° pièce d\'identité', booking.passengerIdNumber]] : []),
      ];
      let y = 258;
      rows.forEach(([label, value], i) => {
        if (i % 2 === 0) doc.rect(50, y - 4, 495, 22).fill('#f9fafb');
        doc.fillColor(gray).fontSize(10).font('Helvetica').text(label, 60, y);
        doc.fillColor(dark).fontSize(10).text(value, 250, y);
        y += 22;
      });

      doc.moveTo(50, y + 8).lineTo(545, y + 8).strokeColor('#e5e7eb').stroke();

      // Infos voyage
      doc.fillColor(dark).fontSize(13).font('Helvetica-Bold').text('Détails du voyage', 50, y + 24);
      const tripRows = [
        ['Départ', trip?.departure || ''],
        ['Destination', trip?.destination || ''],
        ['Date', trip?.departureDate ? new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''],
        ['Heure', trip?.departureDate ? new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''],
        ...(trip?.departureAddress ? [['Lieu de départ', trip.departureAddress]] : []),
        ...(trip?.arrivalAddress ? [['Lieu d\'arrivée', trip.arrivalAddress]] : []),
        ['Nombre de places', `${booking.seats}`],
        ['Prix total', `${booking.totalPrice}€`],
        ['Statut paiement', booking.paymentStatus === 'paid' ? 'Payé' : 'En attente'],
      ];
      let y2 = y + 48;
      tripRows.forEach(([label, value], i) => {
        if (i % 2 === 0) doc.rect(50, y2 - 4, 495, 22).fill('#f9fafb');
        doc.fillColor(gray).fontSize(10).font('Helvetica').text(label, 60, y2);
        doc.fillColor(dark).fontSize(10).text(value, 250, y2);
        y2 += 22;
      });

      // Total
      const totalY = y2 + 20;
      doc.rect(50, totalY, 495, 44).fill(green);
      doc.fillColor('#fff').fontSize(14).font('Helvetica-Bold').text('TOTAL PAYÉ', 70, totalY + 14);
      doc.text(`${booking.totalPrice}€`, 480, totalY + 14, { align: 'right', width: 55 });

      // QR Code
      doc.image(qrBuffer, 430, totalY + 60, { width: 80, height: 80 });
      doc.fillColor(gray).fontSize(8).font('Helvetica').text('Scanner pour vérifier', 430, totalY + 142, { width: 80, align: 'center' });

      // Footer
      doc.moveTo(50, 760).lineTo(545, 760).strokeColor('#e5e7eb').stroke();
      doc.fillColor(gray).fontSize(9).font('Helvetica')
        .text('Beni Drar Transport — Ce billet est nominatif et non remboursable après 24h du départ.', 50, 772, { align: 'center', width: 495 });

      doc.end();
    });
  }

  private async sendTicketEmail(booking: PassengerBooking, name: string, email: string): Promise<void> {
    const trip = booking.trip;
    try {
      const pdfBuffer = await this.generateTicketPdf(booking);
      await (this.mailService as any).transporter.sendMail({
        from: `"Beni Drar Transport" <${process.env.MAIL_USER}>`,
        to: email,
        subject: `Votre billet — ${trip?.departure} → ${trip?.destination}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
            <div style="background:#16a34a;padding:28px;text-align:center;color:#fff">
              <h2 style="margin:0;font-size:20px">✈ Votre billet est confirmé !</h2>
            </div>
            <div style="padding:28px">
              <p style="font-size:15px;color:#111827">Bonjour <strong>${name}</strong>,</p>
              <p style="color:#6b7280;font-size:14px;line-height:1.6">
                Votre réservation de <strong>${booking.seats} place(s)</strong> pour le voyage
                <strong>${trip?.departure} → ${trip?.destination}</strong> est confirmée.<br>
                Votre billet est en pièce jointe.
              </p>
              <div style="background:#f0fdf4;border-radius:10px;padding:16px;border:1px solid #bbf7d0;margin:16px 0">
                <div style="font-size:13px;color:#166534">
                  <div>📅 <strong>${trip?.departureDate ? new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''}</strong></div>
                  <div style="margin-top:6px">🕐 <strong>${trip?.departureDate ? new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}</strong></div>
                  ${trip?.departureAddress ? `<div style="margin-top:6px">📍 <strong>${trip.departureAddress}</strong></div>` : ''}
                </div>
              </div>
              <p style="font-size:12px;color:#9ca3af">Référence : #${booking.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div style="background:#f9fafb;padding:16px;text-align:center;font-size:12px;color:#9ca3af;border-top:1px solid #e5e7eb">
              Beni Drar Transport · agencebenidrar@gmail.com
            </div>
          </div>
        `,
        attachments: [
          {
            filename: `billet-${booking.id.slice(0, 8).toUpperCase()}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf',
          },
        ],
      });
    } catch (e) {
      console.error('Erreur envoi billet:', e);
    }
  }
}