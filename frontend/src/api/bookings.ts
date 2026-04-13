import api from './axios';
import type { Booking } from '../types';

export const createBooking = async (data: Partial<Booking>): Promise<Booking> => {
  const res = await api.post('/bookings', data);
  return res.data;
};

export const getMyBookings = async (): Promise<Booking[]> => {
  const res = await api.get('/bookings/my');
  return res.data;
};

export const getAllBookings = async (): Promise<Booking[]> => {
  const res = await api.get('/bookings');
  return res.data;
};

export const updateBookingStatus = async (
  id: string,
  status: string
): Promise<Booking> => {
  const res = await api.patch(`/bookings/${id}/status`, { status });
  return res.data;
};