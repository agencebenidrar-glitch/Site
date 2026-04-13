import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';
import * as handlebars from 'handlebars';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.MAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  private compileTemplate(templateName: string, context: Record<string, any>): string {
    const possiblePaths = [
      path.join(__dirname, 'templates', `${templateName}.hbs`),
      path.join(process.cwd(), 'src', 'mail', 'templates', `${templateName}.hbs`),
      path.join(process.cwd(), 'dist', 'mail', 'templates', `${templateName}.hbs`),
    ];

    let templateSource: string | null = null;
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        templateSource = fs.readFileSync(p, 'utf8');
        break;
      }
    }

    if (!templateSource) {
      throw new Error(`Template ${templateName} not found`);
    }

    const template = handlebars.compile(templateSource);
    return template(context);
  }

  async sendBookingConfirmation(data: {
    to: string;
    name: string;
    bookingId: string;
    weight: number;
    price: number;
    pickupType: string;
    deliveryType: string;
    pickupAddress?: string;
    deliveryAddress?: string;
  }) {
    try {
      const html = this.compileTemplate('booking-confirmation', {
        ...data,
        bookingId: data.bookingId.slice(0, 8).toUpperCase(),
        pickupType: data.pickupType === 'pickup' ? 'Ramassage domicile' : 'Depot en agence',
        deliveryType: data.deliveryType === 'home' ? 'Livraison domicile' : 'Recuperation en agence',
      });

      await this.transporter.sendMail({
        from: `"Beni Drar Transport" <${process.env.MAIL_USER}>`,
        to: data.to,
        subject: `Confirmation reservation #${data.bookingId.slice(0, 8).toUpperCase()}`,
        html,
      });

      this.logger.log(`Email confirmation envoyé à ${data.to}`);
    } catch (error) {
      this.logger.error(`Erreur envoi email: ${error.message}`);
    }
  }

  async sendStatusUpdate(data: {
    to: string;
    name: string;
    bookingId: string;
    weight: number;
    price: number;
    status: string;
  }) {
    const statusMap = {
      IN_PROGRESS: {
        label: 'En transit',
        icon: 'En route',
        message: 'Votre colis est en route vers le Maroc',
        bg: '#dbeafe',
        color: '#1e40af',
        headerColor: '#2563eb',
      },
      DELIVERED: {
        label: 'Livre !',
        icon: 'Livre',
        message: 'Votre colis a ete livre avec succes',
        bg: '#dcfce7',
        color: '#166534',
        headerColor: '#16a34a',
      },
    };

    const statusInfo = statusMap[data.status as keyof typeof statusMap];
    if (!statusInfo) return;

    try {
      const html = this.compileTemplate('booking-status', {
        name: data.name,
        bookingId: data.bookingId.slice(0, 8).toUpperCase(),
        weight: data.weight,
        price: data.price,
        statusLabel: statusInfo.label,
        statusIcon: statusInfo.icon,
        statusMessage: statusInfo.message,
        statusBg: statusInfo.bg,
        statusColor: statusInfo.color,
        headerColor: statusInfo.headerColor,
      });

      await this.transporter.sendMail({
        from: `"Beni Drar Transport" <${process.env.MAIL_USER}>`,
        to: data.to,
        subject: `Mise a jour colis — ${statusInfo.label}`,
        html,
      });

      this.logger.log(`Email statut ${data.status} envoyé à ${data.to}`);
    } catch (error) {
      this.logger.error(`Erreur envoi email: ${error.message}`);
    }
  }

  async sendPaymentConfirmation(data: {
    to: string;
    name: string;
    bookingId: string;
    amount: number;
    weight: number;
  }) {
    try {
      const html = this.compileTemplate('payment-confirmation', {
        ...data,
        bookingId: data.bookingId.slice(0, 8).toUpperCase(),
        date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
      });

      await this.transporter.sendMail({
        from: `"Beni Drar Transport" <${process.env.MAIL_USER}>`,
        to: data.to,
        subject: `Paiement confirme — ${data.amount}€`,
        html,
      });

      this.logger.log(`Email paiement envoyé à ${data.to}`);
    } catch (error) {
      this.logger.error(`Erreur email paiement: ${error.message}`);
    }
  }

  async sendPaymentNotificationAdmin(data: {
    clientName: string;
    clientEmail: string;
    bookingId: string;
    amount: number;
    weight: number;
    paymentIntentId: string;
  }) {
    try {
      const html = this.compileTemplate('payment-admin', {
        ...data,
        bookingId: data.bookingId.slice(0, 8).toUpperCase(),
        date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
      });

      await this.transporter.sendMail({
        from: `"Beni Drar Transport" <${process.env.MAIL_USER}>`,
        to: process.env.MAIL_USER,
        subject: `Nouveau paiement ${data.amount}€ — ${data.clientName}`,
        html,
      });

      this.logger.log(`Email admin paiement envoyé`);
    } catch (error) {
      this.logger.error(`Erreur email admin: ${error.message}`);
    }
  }

  async sendResetPassword(data: { to: string; name: string; resetUrl: string; }) {
    try {
      const html = this.compileTemplate('reset-password', data);
      await this.transporter.sendMail({
        from: `"Beni Drar Transport" <${process.env.MAIL_USER}>`,
        to: data.to,
        subject: 'Réinitialisation de votre mot de passe',
        html,
      });
      this.logger.log(`Email reset envoyé à ${data.to}`);
    } catch (error) {
      this.logger.error(`Erreur email reset: ${error.message}`);
    }
  }

  







  async sendContactEmail(data: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) {
    try {
      await this.transporter.sendMail({
        from: `"Site Beni Drar" <${process.env.MAIL_USER}>`,
        to: process.env.MAIL_USER,
        replyTo: data.email,
        subject: `[Contact] ${data.subject} — ${data.name}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
            <div style="background:#16a34a;padding:24px;color:#fff">
              <h2 style="margin:0;font-size:18px">Nouveau message de contact</h2>
            </div>
            <div style="padding:24px">
              <table style="width:100%;border-collapse:collapse;font-size:14px">
                <tr><td style="padding:8px 0;color:#6b7280;width:120px">Nom</td><td style="padding:8px 0;font-weight:600;color:#111827">${data.name}</td></tr>
                <tr><td style="padding:8px 0;color:#6b7280">Email</td><td style="padding:8px 0;color:#16a34a">${data.email}</td></tr>
                ${data.phone ? `<tr><td style="padding:8px 0;color:#6b7280">Téléphone</td><td style="padding:8px 0;color:#111827">${data.phone}</td></tr>` : ''}
                <tr><td style="padding:8px 0;color:#6b7280">Sujet</td><td style="padding:8px 0;color:#111827">${data.subject}</td></tr>
              </table>
              <div style="margin-top:16px;padding:16px;background:#f9fafb;border-radius:8px;border-left:4px solid #16a34a">
                <div style="font-size:12px;color:#9ca3af;margin-bottom:8px;font-weight:600">MESSAGE</div>
                <div style="font-size:14px;color:#374151;line-height:1.7;white-space:pre-wrap">${data.message}</div>
              </div>
            </div>
            <div style="padding:16px 24px;background:#f9fafb;font-size:12px;color:#9ca3af;text-align:center;border-top:1px solid #e5e7eb">
              Beni Drar Transport · agencebenidrar@gmail.com
            </div>
          </div>
        `,
      });
      this.logger.log(`Email contact reçu de ${data.email}`);
    } catch (error) {
      this.logger.error(`Erreur email contact: ${error.message}`);
    }
  }
}