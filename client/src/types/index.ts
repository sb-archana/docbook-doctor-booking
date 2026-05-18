export type Role = 'patient' | 'admin' | 'doctor';
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  createdAt: string;
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialization: string;
  bio?: string;
  experienceYears: number;
  imageUrl?: string;
  photoFileId?: number;
  consultationFee: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  schedules?: DoctorSchedule[];
}

export interface DoctorSchedule {
  id: string;
  doctorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isActive: boolean;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface Appointment {
  id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  doctor?: {
    id: string;
    name: string;
    specialization: string;
    imageUrl?: string;
    consultationFee: number;
  };
  patient?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
}

export interface AdminStats {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  todayCount: number;
  totalRevenue: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
