import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Stripe from 'stripe';
import { Booking } from '../bookings/booking.entity';
import { MailService } from '../mail/mail.service';
import { LoyaltyService } from '../loyalty/loyalty.service';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    private mailService: MailService,
    private loyaltyService: LoyaltyService,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
      apiVersion: '2026-03-25.dahlia' as any,
    });
  }

  async createPaymentIntent(bookingId: string, userId: string): Promise<{
    clientSecret: string;
    amount: number;
  }> {
    const booking = await this.bookingsRepository.findOne({
      where: { id: bookingId, userId },
      relations: ['user'],
    });

    if (!booking) throw new NotFoundException('Reservation non trouvee');
    if (booking.paymentStatus === 'paid') {
      throw new BadRequestException('Cette reservation est deja payee');
    }

    if (booking.stripePaymentIntentId) {
      try {
        const existing = await this.stripe.paymentIntents.retrieve(
          booking.stripePaymentIntentId
        );
        if (existing.status !== 'succeeded' && existing.client_secret) {
          return {
            clientSecret: existing.client_secret,
            amount: Number(booking.price),
          };
        }
      } catch {}
    }

    const amount = Math.round(Number(booking.price) * 100);

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount,
      currency: 'eur',
      metadata: {
        bookingId: booking.id,
        userId,
      },
      description: `Beni Drar Transport — Reservation #${booking.id.slice(0, 8).toUpperCase()}`,
    });

    await this.bookingsRepository.update(bookingId, {
      stripePaymentIntentId: paymentIntent.id,
    });

    return {
      clientSecret: paymentIntent.client_secret as string,
      amount: Number(booking.price),
    };
  }

  async confirmByPaymentIntent(paymentIntentId: string, userId: string): Promise<void> {
    const booking = await this.bookingsRepository.findOne({
      where: { stripePaymentIntentId: paymentIntentId, userId },
      relations: ['user'],
    });
    if (!booking) return;

    await this.bookingsRepository.update(booking.id, { paymentStatus: 'paid' });

    // Gagner des points de fidélité
    try {
      await this.loyaltyService.earnPoints(userId, Number(booking.weight), booking.id);
    } catch {}

    if (booking.user) {
      try {
        await this.mailService.sendPaymentConfirmation({
          to: booking.user.email,
          name: booking.user.name,
          bookingId: booking.id,
          amount: Number(booking.price),
          weight: Number(booking.weight),
        });
      } catch {}

      try {
        await this.mailService.sendPaymentNotificationAdmin({
          clientName: booking.user.name,
          clientEmail: booking.user.email,
          bookingId: booking.id,
          amount: Number(booking.price),
          weight: Number(booking.weight),
          paymentIntentId,
        });
      } catch {}
    }
  }

  async handleWebhook(payload: Buffer, signature: string): Promise<void> {
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET as string,
      );
    } catch {
      throw new Error('Webhook signature invalide');
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const booking = await this.bookingsRepository.findOne({
        where: { stripePaymentIntentId: paymentIntent.id },
        relations: ['user'],
      });
      if (booking) {
        await this.bookingsRepository.update(booking.id, { paymentStatus: 'paid' });
      }
    }
  }

  async getPaymentStatus(bookingId: string, userId: string): Promise<{
    paymentStatus: string;
    price: number;
  }> {
    const booking = await this.bookingsRepository.findOne({
      where: { id: bookingId, userId },
    });
    if (!booking) throw new NotFoundException('Reservation non trouvee');

    return {
      paymentStatus: booking.paymentStatus || 'unpaid',
      price: Number(booking.price),
    };
  }
}