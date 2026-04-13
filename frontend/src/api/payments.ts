import api from './axios';

export const createPaymentIntent = async (bookingId: string): Promise<{
  clientSecret: string;
  amount: number;
}> => {
  const res = await api.post(`/payments/create-intent/${bookingId}`);
  return res.data;
};

export const getPaymentStatus = async (bookingId: string): Promise<{
  paymentStatus: string;
  price: number;
}> => {
  const res = await api.get(`/payments/status/${bookingId}`);
  return res.data;
};

export const confirmPayment = async (paymentIntentId: string): Promise<any> => {
  const res = await api.post(`/payments/confirm/${paymentIntentId}`);
  return res.data;
};