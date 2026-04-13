import api from './axios';

export interface Trip {
  id: string;
  departure: string;
  destination: string;
  direction: 'france_to_morocco' | 'morocco_to_france';
  departureDate: string;
  maxCapacity: number;
  currentLoad: number;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  driver?: { id: string; name: string; email: string };
  driverId?: string;
  createdAt: string;
}

export interface CreateTripData {
  departure: string;
  destination: string;
  direction?: string;
  departureDate: string;
  maxCapacity: number;
  notes?: string;
  driverId?: string;
}

export const getAllTrips = async (): Promise<Trip[]> => {
  const res = await api.get('/trips');
  return res.data;
};

export const getUpcomingTrips = async (): Promise<Trip[]> => {
  const res = await api.get('/trips/upcoming');
  return res.data;
};

export const createTrip = async (data: CreateTripData): Promise<Trip> => {
  const res = await api.post('/trips', data);
  return res.data;
};

export const updateTripStatus = async (id: string, status: string): Promise<Trip> => {
  const res = await api.patch(`/trips/${id}/status`, { status });
  return res.data;
};

export const getTripBookings = async (tripId: string): Promise<any[]> => {
  const res = await api.get(`/bookings/by-trip/${tripId}`);
  return res.data;
};

export const downloadManifest = async (tripId: string, tripName: string): Promise<void> => {
  const res = await api.get(`/trips/${tripId}/manifest`, { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `manifeste-${tripName}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};