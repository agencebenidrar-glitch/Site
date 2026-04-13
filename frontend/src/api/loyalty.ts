import api from './axios';

export interface LoyaltyData {
  balance: number;
  history: LoyaltyTransaction[];
  levelInfo: LevelInfo;
  config: {
    pointsPerKg: number;
    pointsForDiscount: number;
    discountValue: number;
  };
}

export interface LoyaltyTransaction {
  id: string;
  points: number;
  type: 'EARNED' | 'REDEEMED' | 'BONUS' | 'EXPIRED';
  description: string;
  bookingId?: string;
  createdAt: string;
}

export interface LevelInfo {
  level: string;
  icon: string;
  color: string;
  nextLevel: string;
  nextPoints: number;
  progress: number;
}

export const getMyLoyalty = async (): Promise<LoyaltyData> => {
  const res = await api.get('/loyalty/me');
  return res.data;
};

export const redeemPoints = async (points: number): Promise<{ success: boolean; discount: number; message: string }> => {
  const res = await api.post('/loyalty/redeem', { points });
  return res.data;
};