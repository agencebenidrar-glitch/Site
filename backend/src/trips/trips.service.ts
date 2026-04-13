import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Trip, TripStatus } from 'src/trips/trips.entity';
import { CreateTripDto } from './dto/create-trip.dto';
import { Booking } from '../bookings/booking.entity';

@Injectable()
export class TripsService {
  constructor(
    @InjectRepository(Trip)
    private tripsRepository: Repository<Trip>,
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
  ) {}

  async create(dto: CreateTripDto): Promise<Trip> {
    const trip = this.tripsRepository.create({
      ...dto,
      departureDate: new Date(dto.departureDate),
    });
    return this.tripsRepository.save(trip);
  }

  async findAll(): Promise<Trip[]> {
    return this.tripsRepository.find({
      relations: ['driver'],
      order: { departureDate: 'ASC' },
    });
  }

  async findUpcoming(): Promise<Trip[]> {
    return this.tripsRepository
      .createQueryBuilder('trip')
      .leftJoinAndSelect('trip.driver', 'driver')
      .where('trip.departureDate >= :now', { now: new Date() })
      .andWhere('trip.status != :cancelled', { cancelled: TripStatus.CANCELLED })
      .orderBy('trip.departureDate', 'ASC')
      .getMany();
  }

  async findOne(id: string): Promise<Trip> {
    const trip = await this.tripsRepository.findOne({
      where: { id },
      relations: ['driver'],
    });
    if (!trip) throw new NotFoundException('Voyage non trouvé');
    return trip;
  }

  async updateStatus(id: string, status: TripStatus): Promise<Trip> {
    const trip = await this.findOne(id);
    trip.status = status;
    return this.tripsRepository.save(trip);
  }

  async addLoad(tripId: string, weight: number): Promise<Trip> {
    const trip = await this.findOne(tripId);
    const newLoad = Number(trip.currentLoad) + weight;
    if (newLoad > Number(trip.maxCapacity)) {
      throw new BadRequestException('Capacité maximale dépassée');
    }
    trip.currentLoad = newLoad;
    return this.tripsRepository.save(trip);
  }

  async getRemainingCapacity(tripId: string): Promise<number> {
    const trip = await this.findOne(tripId);
    return Number(trip.maxCapacity) - Number(trip.currentLoad);
  }





  async generateManifest(tripId: string): Promise<Buffer> {
    const trip = await this.findOne(tripId);
    const bookings = await this.bookingsRepository.find({
      where: { tripId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });

    const PDFDocument = require('pdfkit');
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks: Buffer[] = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const green = '#16a34a';
      const gray = '#6b7280';
      const dark = '#111827';

      // Header
      doc.rect(0, 0, 595, 110).fill(green);
      doc.fillColor('#fff').fontSize(22).font('Helvetica-Bold')
        .text('Beni Drar Transport', 50, 30);
      doc.fontSize(12).font('Helvetica')
        .text('Manifeste de chargement', 50, 58);
      doc.fontSize(10)
        .text(`${trip.departure} → ${trip.destination}`, 50, 76)
        .text(`Départ : ${new Date(trip.departureDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} à ${new Date(trip.departureDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`, 50, 92);

      // Stats
      const totalWeight = bookings.reduce((s, b) => s + Number(b.weight), 0);
      const totalRevenue = bookings.reduce((s, b) => s + Number(b.price), 0);
      const paidCount = bookings.filter(b => b.paymentStatus === 'paid').length;

      doc.fillColor(dark).fontSize(11).font('Helvetica')
        .text(`Total bagages : ${bookings.length}`, 50, 130)
        .text(`Poids total : ${totalWeight} kg / ${trip.maxCapacity} kg`, 200, 130)
        .text(`CA total : ${totalRevenue}€`, 400, 130)
        .text(`Payés : ${paidCount}/${bookings.length}`, 50, 148);

      doc.moveTo(50, 165).lineTo(545, 165).strokeColor('#e5e7eb').stroke();

      // Table header
      const cols = { num: 50, client: 80, weight: 290, pickup: 340, delivery: 420, payment: 490 };
      const headerY = 175;
      doc.rect(50, headerY, 495, 22).fill('#f3f4f6');
      doc.fillColor(gray).fontSize(9).font('Helvetica-Bold')
        .text('N°', cols.num, headerY + 7)
        .text('CLIENT', cols.client, headerY + 7)
        .text('POIDS', cols.weight, headerY + 7)
        .text('RAMASSAGE', cols.pickup, headerY + 7)
        .text('LIVRAISON', cols.delivery, headerY + 7)
        .text('PAIEMENT', cols.payment, headerY + 7);

      let rowY = headerY + 28;
      bookings.forEach((booking: any, i) => {
        if (i % 2 === 0) {
          doc.rect(50, rowY - 4, 495, 20).fill('#fafafa');
        }

        const clientName = booking.user?.name || 'Client agence';
        const truncName = clientName.length > 18 ? clientName.slice(0, 18) + '...' : clientName;

        doc.fillColor(dark).fontSize(9).font('Helvetica')
          .text(String(i + 1), cols.num, rowY)
          .text(truncName, cols.client, rowY)
          .text(`${booking.weight} kg`, cols.weight, rowY)
          .text(booking.pickupType === 'pickup' ? 'Domicile' : 'Agence', cols.pickup, rowY)
          .text(booking.deliveryType === 'home' ? 'Domicile' : 'Agence', cols.delivery, rowY);

        const isPaid = booking.paymentStatus === 'paid';
        doc.fillColor(isPaid ? '#16a34a' : '#f59e0b').fontSize(9)
          .text(isPaid ? 'Payé' : 'En attente', cols.payment, rowY);

        rowY += 20;

        if (booking.pickupAddress || booking.deliveryAddress) {
          doc.fillColor(gray).fontSize(8).font('Helvetica');
          if (booking.pickupAddress) {
            const truncAddr = booking.pickupAddress.length > 40 ? booking.pickupAddress.slice(0, 40) + '...' : booking.pickupAddress;
            doc.text(`  📍 ${truncAddr}`, cols.client, rowY);
            rowY += 14;
          }
          if (booking.deliveryAddress) {
            const truncAddr = booking.deliveryAddress.length > 40 ? booking.deliveryAddress.slice(0, 40) + '...' : booking.deliveryAddress;
            doc.text(`  🏠 ${truncAddr}`, cols.client, rowY);
            rowY += 14;
          }
        }

        doc.moveTo(50, rowY).lineTo(545, rowY).strokeColor('#f3f4f6').lineWidth(0.5).stroke();
        rowY += 6;

        if (rowY > 750) {
          doc.addPage();
          rowY = 50;
        }
      });

      // Footer
      const footerY = Math.max(rowY + 20, 740);
      doc.rect(50, footerY, 495, 40).fill(green);
      doc.fillColor('#fff').fontSize(11).font('Helvetica-Bold')
        .text(`TOTAL : ${bookings.length} colis — ${totalWeight} kg — ${totalRevenue}€`, 70, footerY + 14);

      doc.end();
    });
  }
}