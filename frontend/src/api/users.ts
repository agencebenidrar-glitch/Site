import api from './axios';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt: string;
}

export const getAllUsers = async (): Promise<Client[]> => {
  const res = await api.get('/users');
  return res.data;
};

export const updateUserRole = async (id: string, role: string): Promise<Client> => {
  const res = await api.patch(`/users/${id}/role`, { role });
  return res.data;
};