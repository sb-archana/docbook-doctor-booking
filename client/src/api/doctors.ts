import api from './client';
import type { Doctor, TimeSlot } from '../types';

export const doctorsApi = {
  list: (params?: { specialization?: string; search?: string; page?: number; limit?: number }) =>
    api
      .get<{ doctors: Doctor[]; total: number; page: number; limit: number }>('/doctors', { params })
      .then((r) => r.data),

  getById: (id: string) => api.get<Doctor>(`/doctors/${id}`).then((r) => r.data),

  getSlots: (id: string, date: string) =>
    api.get<TimeSlot[]>(`/doctors/${id}/slots`, { params: { date } }).then((r) => r.data),

  getSpecializations: () => api.get<string[]>('/doctors/specializations').then((r) => r.data),
};
