import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '../api/auth';
import type { Doctor } from '../types';

interface DoctorAuthContextValue {
  doctor: Doctor | null;
  isLoading: boolean;
  doctorLogin: (email: string, password: string) => Promise<void>;
  doctorLogout: () => void;
  setDoctor: (doctor: Doctor) => void;
}

const DoctorAuthContext = createContext<DoctorAuthContextValue | null>(null);

export function DoctorAuthProvider({ children }: { children: ReactNode }) {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('doctor_token');
    if (token) {
      authApi
        .doctorMe(token)
        .then(setDoctor)
        .catch(() => localStorage.removeItem('doctor_token'))
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  async function doctorLogin(email: string, password: string) {
    const res = await authApi.doctorLogin(email, password);
    localStorage.setItem('doctor_token', res.token);
    setDoctor(res.doctor);
  }

  function doctorLogout() {
    localStorage.removeItem('doctor_token');
    setDoctor(null);
  }

  return (
    <DoctorAuthContext.Provider value={{ doctor, isLoading, doctorLogin, doctorLogout, setDoctor }}>
      {children}
    </DoctorAuthContext.Provider>
  );
}

export function useDoctorAuth() {
  const ctx = useContext(DoctorAuthContext);
  if (!ctx) throw new Error('useDoctorAuth must be used within DoctorAuthProvider');
  return ctx;
}
