import api from './client';
import type { Doctor } from '../types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export function doctorPhotoUrl(doctor: Pick<Doctor, 'name' | 'imageUrl' | 'photoFileId'>): string {
  if (doctor.photoFileId) return `${API_BASE}/api/files/${doctor.photoFileId}`;
  if (doctor.imageUrl) return doctor.imageUrl;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=2563eb&color=fff&size=100`;
}

export async function uploadFile(file: File): Promise<number> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post<{ id: number }>('/files', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.id;
}
