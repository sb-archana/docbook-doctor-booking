import api from './client';
import type { Appointment } from '../types';

export const appointmentsApi = {
  book: (data: { doctorId: string; appointmentDate: string; startTime: string; notes?: string }) =>
    api.post<Appointment>('/appointments', data).then((r) => r.data),

  getMyAppointments: () => api.get<Appointment[]>('/appointments').then((r) => r.data),

  cancel: (id: string) => api.patch<Appointment>(`/appointments/${id}/cancel`).then((r) => r.data),
};
