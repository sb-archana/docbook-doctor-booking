import api from './client';
import type { AdminStats, Doctor, DoctorSchedule, Appointment, AppointmentStatus, User, PaginatedResponse } from '../types';

export const adminApi = {
  getStats: () => api.get<AdminStats>('/admin/stats').then((r) => r.data),

  getDoctors: () => api.get<Doctor[]>('/admin/doctors').then((r) => r.data),
  createDoctor: (data: Partial<Doctor>) =>
    api.post<Doctor>('/admin/doctors', data).then((r) => r.data),
  updateDoctor: (id: string, data: Partial<Doctor>) =>
    api.put<Doctor>(`/admin/doctors/${id}`, data).then((r) => r.data),
  deleteDoctor: (id: string) => api.delete(`/admin/doctors/${id}`).then((r) => r.data),

  getSchedules: (doctorId: string) =>
    api.get<DoctorSchedule[]>(`/admin/doctors/${doctorId}/schedules`).then((r) => r.data),
  createSchedule: (doctorId: string, data: Partial<DoctorSchedule>) =>
    api.post<DoctorSchedule>(`/admin/doctors/${doctorId}/schedules`, data).then((r) => r.data),
  updateSchedule: (id: string, data: Partial<DoctorSchedule>) =>
    api.put<DoctorSchedule>(`/admin/schedules/${id}`, data).then((r) => r.data),
  deleteSchedule: (id: string) => api.delete(`/admin/schedules/${id}`).then((r) => r.data),

  getPatients: (params?: { page?: number; limit?: number }) =>
    api
      .get<PaginatedResponse<User>>('/admin/patients', { params })
      .then((r) => r.data),
  getPatient: (id: string) =>
    api
      .get<User & { appointments: Appointment[] }>(`/admin/patients/${id}`)
      .then((r) => r.data),

  getAppointments: (params?: { status?: string; doctorId?: string; page?: number }) =>
    api
      .get<{ appointments: Appointment[]; total: number; page: number; limit: number }>(
        '/admin/appointments',
        { params },
      )
      .then((r) => r.data),
  updateAppointmentStatus: (id: string, status: AppointmentStatus) =>
    api.patch<Appointment>(`/admin/appointments/${id}/status`, { status }).then((r) => r.data),
};
