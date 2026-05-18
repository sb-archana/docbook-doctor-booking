import api from './client';
import type { User, Doctor } from '../types';

export const authApi = {
  register: (data: { name: string; email: string; password: string; phone?: string }) =>
    api.post<{ user: User; token: string }>('/auth/register', data).then((r) => r.data),

  login: (email: string, password: string) =>
    api.post<{ user: User; token: string }>('/auth/login', { email, password }).then((r) => r.data),

  me: () => api.get<User>('/auth/me').then((r) => r.data),

  doctorLogin: (email: string, password: string) =>
    api.post<{ doctor: Doctor; token: string }>('/auth/doctor-login', { email, password }).then((r) => r.data),

  doctorMe: (token: string) =>
    api.get<Doctor>('/auth/doctor-me', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.data),
};
