import axios from 'axios';
import type { Appointment, Doctor } from '../types';

const doctorClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? 'http://localhost:4000'}/api`,
  headers: { 'Content-Type': 'application/json' },
});

doctorClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('doctor_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

doctorClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('doctor_token');
      window.location.href = '/doctor-login';
    }
    return Promise.reject(err);
  },
);

export const doctorApi = {
  getAppointments: () =>
    doctorClient.get<Appointment[]>('/doctors/my/appointments').then((r) => r.data),

  updateAppointmentStatus: (id: string, status: 'confirmed' | 'completed') =>
    doctorClient.patch<Appointment>(`/doctors/my/appointments/${id}/status`, { status }).then((r) => r.data),

  updateProfile: (data: {
    name?: string;
    phone?: string | null;
    bio?: string | null;
    experienceYears?: number;
    consultationFee?: number;
  }) => doctorClient.put<Doctor>('/doctors/my/profile', data).then((r) => r.data),
};
