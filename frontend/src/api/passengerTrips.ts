import api from './axios';

export interface PassengerTrip {
  id: string;
  departure: string;
  destination: string;
  direction: 'france_to_morocco' | 'morocco_to_france';
  departureDate: string;
  totalSeats: number;
  bookedSeats: number;
  pricePerSeat: number;
  departureAddress?: string;
  arrivalAddress?: string;
  notes?: string;
  status: 'OPEN' | 'FULL' | 'DEPARTED' | 'CANCELLED';
  createdAt: string;
}

export interface PassengerBooking {
  id: string;
  tripId: string;
  trip?: PassengerTrip;
  userId?: string;
  user?: any;
  passengerName?: string;
  passengerPhone?: string;
  passengerEmail?: string;
  passengerIdNumber?: string;
  seats: number;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  paymentStatus: string;
  stripePaymentIntentId?: string;
  createdAt: string;
}

export const getUpcomingPassengerTrips = async (): Promise<PassengerTrip[]> => {
  const res = await api.get('/passenger-trips/upcoming');
  return res.data;
};

export const getAllPassengerTrips = async (): Promise<PassengerTrip[]> => {
  const res = await api.get('/passenger-trips');
  return res.data;
};

export const createPassengerTrip = async (data: Partial<PassengerTrip>): Promise<PassengerTrip> => {
  const res = await api.post('/passenger-trips', data);
  return res.data;
};

export const updatePassengerTripStatus = async (id: string, status: string): Promise<PassengerTrip> => {
  const res = await api.patch(`/passenger-trips/${id}/status`, { status });
  return res.data;
};

export const createPassengerBooking = async (data: {
  tripId: string;
  seats: number;
  passengerIdNumber?: string;
}): Promise<PassengerBooking> => {
  const res = await api.post('/passenger-trips/bookings', data);
  return res.data;
};

export const getMyPassengerBookings = async (): Promise<PassengerBooking[]> => {
  const res = await api.get('/passenger-trips/bookings/my');
  return res.data;
};

export const createPassengerPaymentIntent = async (bookingId: string): Promise<{ clientSecret: string; amount: number }> => {
  const res = await api.post(`/passenger-trips/bookings/${bookingId}/payment-intent`);
  return res.data;
};

export const confirmPassengerPayment = async (paymentIntentId: string): Promise<void> => {
  await api.post(`/passenger-trips/bookings/confirm/${paymentIntentId}`);
};

export const downloadTicket = async (bookingId: string): Promise<void> => {
  const res = await api.get(`/passenger-trips/bookings/${bookingId}/ticket`, { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `billet-${bookingId.slice(0, 8).toUpperCase()}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const getTripPassengers = async (tripId: string): Promise<PassengerBooking[]> => {
  const res = await api.get(`/passenger-trips/${tripId}/bookings`);
  return res.data;
};