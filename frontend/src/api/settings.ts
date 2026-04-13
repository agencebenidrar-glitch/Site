import api from './axios';

export interface Pricing {
  pricePerKg: number;
  pickupFee: number;
  deliveryFee: number;
}

export const getPricing = async (): Promise<Pricing> => {
  const res = await api.get('/settings/pricing');
  return res.data;
};

export const updatePricing = async (pricing: Partial<Pricing>): Promise<Pricing> => {
  const res = await api.patch('/settings/pricing', pricing);
  return res.data;
};

export interface Services {
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
}

export const getServices = async (): Promise<Services> => {
  const res = await api.get('/settings/services');
  return res.data;
};

export const updateServices = async (services: Partial<Services>): Promise<Services> => {
  const res = await api.patch('/settings/services', services);
  return res.data;
};