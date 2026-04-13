import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from './settings.entity';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting)
    private settingsRepository: Repository<Setting>,
  ) {}

  async get(key: string): Promise<string | null> {
    const setting = await this.settingsRepository.findOne({ where: { key } });
    return setting ? setting.value : null;
  }

  async set(key: string, value: string): Promise<Setting> {
    const existing = await this.settingsRepository.findOne({ where: { key } });
    if (existing) {
      existing.value = value;
      return this.settingsRepository.save(existing);
    }
    const setting = this.settingsRepository.create({ key, value });
    return this.settingsRepository.save(setting);
  }

  async getAll(): Promise<Record<string, string>> {
    const settings = await this.settingsRepository.find();
    return settings.reduce((acc, s) => ({ ...acc, [s.key]: s.value }), {});
  }

  async getPricing(): Promise<{
    pricePerKg: number;
    pickupFee: number;
    deliveryFee: number;
  }> {
    const all = await this.getAll();
    return {
      pricePerKg: Number(all['price_per_kg'] || 2),
      pickupFee: Number(all['pickup_fee'] || 15),
      deliveryFee: Number(all['delivery_fee'] || 10),
    };
  }

  async initDefaults(): Promise<void> {
    const defaults = [
      { key: 'price_per_kg', value: '2' },
      { key: 'pickup_fee', value: '15' },
      { key: 'delivery_fee', value: '10' },
      { key: 'pickup_enabled', value: 'true' },
      { key: 'delivery_enabled', value: 'true' },
    ];
    for (const d of defaults) {
      const exists = await this.settingsRepository.findOne({ where: { key: d.key } });
      if (!exists) await this.settingsRepository.save(this.settingsRepository.create(d));
    }
  }





  async getServices(): Promise<{
    pickupEnabled: boolean;
    deliveryEnabled: boolean;
  }> {
    const all = await this.getAll();
    return {
      pickupEnabled: all['pickup_enabled'] !== 'false',
      deliveryEnabled: all['delivery_enabled'] !== 'false',
    };
  }




  async updateServices(data: {
    pickupEnabled?: boolean;
    deliveryEnabled?: boolean;
  }): Promise<{ pickupEnabled: boolean; deliveryEnabled: boolean }> {
    if (data.pickupEnabled !== undefined)
      await this.set('pickup_enabled', String(data.pickupEnabled));
    if (data.deliveryEnabled !== undefined)
      await this.set('delivery_enabled', String(data.deliveryEnabled));
    return this.getServices();
  }
}