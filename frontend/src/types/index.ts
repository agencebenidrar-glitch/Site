export interface User {
  id: string;
  name: string;
  email: string;
  role: 'client' | 'admin' | 'driver';
}

export type Booking = {
  id: string;
  userId: string;
  weight: number;
  price: number;
  originalPrice?: number;
  discountAmount?: number;
  promoCode?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'DELIVERED';
  pickupType: 'pickup' | 'drop';
  deliveryType: 'home' | 'agency';
  pickupAddress?: string;
  pickupDate?: string;
  deliveryAddress?: string;
  notes?: string;
  createdAt: string;
  paymentStatus?: string;
  stripePaymentIntentId?: string;
  tripId?: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
}