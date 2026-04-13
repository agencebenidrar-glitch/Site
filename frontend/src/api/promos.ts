import api from './axios';

export interface Promo {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  active: boolean;
  maxUses?: number;
  usedCount: number;
  expiresAt?: string;
  description?: string;
  createdAt: string;
}

export const validatePromo = async (code: string, orderAmount: number) => {
  const res = await api.post('/promos/validate', { code, orderAmount });
  return res.data;
};

export const getAllPromos = async (): Promise<Promo[]> => {
  const res = await api.get('/promos');
  return res.data;
};

export const createPromo = async (data: Partial<Promo>): Promise<Promo> => {
  const res = await api.post('/promos', data);
  return res.data;
};

export const togglePromo = async (id: string): Promise<Promo> => {
  const res = await api.patch(`/promos/${id}/toggle`);
  return res.data;
};

export const deletePromo = async (id: string): Promise<void> => {
  await api.delete(`/promos/${id}`);
};