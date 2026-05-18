import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useState } from 'react';
import { Menu, Stethoscope } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import type { Role } from './types';
import { DoctorAuthProvider, useDoctorAuth } from './context/DoctorAuthContext';
import { FullPageSpinner } from './components/ui/Spinner';
import { Navbar } from './components/layout/Navbar';
import { AdminSidebar } from './components/layout/AdminSidebar';

import { Landing } from './pages/Landing';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { Doctors } from './pages/patient/Doctors';
import { DoctorDetail } from './pages/patient/DoctorDetail';
import { Appointments } from './pages/patient/Appointments';
import { Dashboard } from './pages/admin/Dashboard';
import { AdminDoctors } from './pages/admin/Doctors';
import { AdminSchedules } from './pages/admin/Schedules';
import { AdminAppointments } from './pages/admin/Appointments';
import { AdminPatients } from './pages/admin/Patients';
import { AdminPatientDetail } from './pages/admin/PatientDetail';
import { DoctorLogin } from './pages/doctor/Login';
import { DoctorDashboard } from './pages/doctor/Dashboard';

const qc = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-gray-900 text-white sticky top-0 z-30 shadow-md">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-300 hover:text-white transition-colors p-1 -ml-1"
            aria-label="Open sidebar"
          >
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <Stethoscope size={18} className="text-blue-400" />
            <span className="font-semibold text-sm">DocBook Admin</span>
          </div>
        </div>
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

function GuestOnly() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <FullPageSpinner />;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/doctors'} replace />;
  return <Outlet />;
}

function DoctorGuestOnly() {
  const { doctor, isLoading } = useDoctorAuth();
  if (isLoading) return <FullPageSpinner />;
  if (doctor) return <Navigate to="/doctor/dashboard" replace />;
  return <Outlet />;
}

function RequireDoctor() {
  const { doctor, isLoading } = useDoctorAuth();
  if (isLoading) return <FullPageSpinner />;
  if (!doctor) return <Navigate to="/doctor-login" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <DoctorAuthProvider>
          <Toaster position="top-right" richColors closeButton />
          <BrowserRouter>
            <Routes>
              {/* Guest-only routes */}
              <Route element={<GuestOnly />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Route>

              {/* Doctor auth routes */}
              <Route element={<DoctorGuestOnly />}>
                <Route path="/doctor-login" element={<DoctorLogin />} />
              </Route>

              {/* Doctor protected routes */}
              <Route element={<RequireDoctor />}>
                <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
              </Route>

              {/* Public layout routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Landing />} />
                <Route path="/doctors" element={<Doctors />} />
                <Route path="/doctors/:id" element={<DoctorDetail />} />

                {/* Patient protected routes */}
                <Route element={<RequireAuth roles={['patient']} />}>
                  <Route path="/appointments" element={<Appointments />} />
                </Route>
              </Route>

              {/* Admin layout routes */}
              <Route element={<RequireAuth roles={['admin']} />}>
                <Route element={<AdminLayout />}>
                  <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="/admin/dashboard" element={<Dashboard />} />
                  <Route path="/admin/doctors" element={<AdminDoctors />} />
                  <Route path="/admin/doctors/:doctorId/schedules" element={<AdminSchedules />} />
                  <Route path="/admin/patients" element={<AdminPatients />} />
                  <Route path="/admin/patients/:id" element={<AdminPatientDetail />} />
                  <Route path="/admin/appointments" element={<AdminAppointments />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </DoctorAuthProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
