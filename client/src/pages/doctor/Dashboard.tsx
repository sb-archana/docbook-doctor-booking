import { useState } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlarmClock,
  CalendarSearch,
  User,
  Phone,
  Mail,
  LogOut,
  Stethoscope,
  Pencil,
} from 'lucide-react';
import { PhoneDisplay } from '../../components/ui/PhoneDisplay';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { doctorApi } from '../../api/doctor';
import { useDoctorAuth } from '../../context/DoctorAuthContext';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FilterTabs } from '../../components/ui/FilterTabs';
import { EmptyState } from '../../components/ui/EmptyState';
import { AppointmentCardSkeleton } from '../../components/ui/Skeleton';
import { SearchInput } from '../../components/ui/SearchInput';
import { PageHeader } from '../../components/ui/PageHeader';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import type { Appointment, Doctor } from '../../types';
import { fmt12, formatDate } from '../../utils/time';

function EditProfileModal({
  doctor,
  isOpen,
  onClose,
  onSaved,
}: {
  doctor: Doctor;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (updated: Doctor) => void;
}) {
  const [form, setForm] = useState({
    name: doctor.name,
    phone: doctor.phone ?? '',
    bio: doctor.bio ?? '',
    experienceYears: String(doctor.experienceYears),
    consultationFee: String(doctor.consultationFee),
  });

  const mutation = useMutation({
    mutationFn: () =>
      doctorApi.updateProfile({
        name: form.name.trim() || undefined,
        phone: form.phone.trim() || null,
        bio: form.bio.trim() || null,
        experienceYears: parseInt(form.experienceYears, 10) || 0,
        consultationFee: parseInt(form.consultationFee, 10) || 0,
      }),
    onSuccess: (updated) => {
      toast.success('Profile updated.');
      onSaved(updated);
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Could not update profile.');
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    mutation.mutate();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          required
        />
        <Input
          label="Phone"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          placeholder="Optional"
        />
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Bio</label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            rows={3}
            placeholder="Optional"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Experience (years)"
            type="number"
            min={0}
            value={form.experienceYears}
            onChange={(e) => setForm((f) => ({ ...f, experienceYears: e.target.value }))}
          />
          <Input
            label="Consultation Fee (₹)"
            type="number"
            min={0}
            value={form.consultationFee}
            onChange={(e) => setForm((f) => ({ ...f, consultationFee: e.target.value }))}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white border-0" disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

type FilterValue = 'all' | 'upcoming' | 'past';

const FILTER_OPTIONS: { label: string; value: FilterValue }[] = [
  { label: 'All', value: 'all' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Past', value: 'past' },
];

function AppointmentCard({
  appt,
  onConfirm,
  onComplete,
}: {
  appt: Appointment;
  onConfirm: () => void;
  onComplete: () => void;
}) {
  const isPast = new Date(`${appt.appointmentDate}T${appt.endTime}`) < new Date();
  const canConfirm = !isPast && appt.status === 'pending';
  const canComplete = appt.status === 'confirmed' || (isPast && appt.status === 'pending');

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
          <User size={20} className="text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-gray-900">{appt.patient?.name}</h3>
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                {appt.patient?.email && (
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Mail size={10} />
                    {appt.patient.email}
                  </span>
                )}
                {appt.patient?.phone && (
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Phone size={10} />
                    <PhoneDisplay phone={appt.patient.phone} />
                  </span>
                )}
              </div>
            </div>
            <StatusBadge status={appt.status} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 text-sm text-gray-600">
            <span className="flex items-center gap-1.5">
              <Calendar size={13} className="text-gray-400" />
              {formatDate(appt.appointmentDate)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={13} className="text-gray-400" />
              {fmt12(appt.startTime)} – {fmt12(appt.endTime)}
            </span>
          </div>
          {appt.notes && (
            <p className="mt-2 text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2 line-clamp-2">
              {appt.notes}
            </p>
          )}
        </div>
      </div>
      {(canConfirm || canComplete) && (
        <div className="mt-4 pt-4 border-t border-gray-50 flex justify-end gap-2">
          {canConfirm && (
            <Button size="sm" onClick={onConfirm} className="gap-1 bg-blue-600 hover:bg-blue-700 text-white border-0">
              <CheckCircle2 size={13} />
              Confirm
            </Button>
          )}
          {canComplete && (
            <Button size="sm" onClick={onComplete} className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white border-0">
              <CheckCircle2 size={13} />
              Mark Complete
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function StatsSidebar({
  appointments,
  isLoading,
  doctor,
  onEditProfile,
}: {
  appointments: Appointment[];
  isLoading: boolean;
  doctor: any;
  onEditProfile: () => void;
}) {
  const now = new Date();
  const stats = {
    total: appointments.length,
    upcoming: appointments.filter(
      (a) => new Date(`${a.appointmentDate}T${a.endTime}`) >= now && a.status !== 'cancelled' && a.status !== 'completed',
    ).length,
    completed: appointments.filter((a) => a.status === 'completed').length,
    cancelled: appointments.filter((a) => a.status === 'cancelled').length,
  };

  const nextAppt = appointments
    .filter((a) => new Date(`${a.appointmentDate}T${a.startTime}`) >= now && a.status !== 'cancelled')
    .sort(
      (a, b) =>
        new Date(`${a.appointmentDate}T${a.startTime}`).getTime() -
        new Date(`${b.appointmentDate}T${b.startTime}`).getTime(),
    )[0];

  return (
    <aside className="w-full lg:w-72 shrink-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
      {/* Doctor profile card */}
      {doctor && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3 mb-4">
            <img
              src={
                doctor.imageUrl ??
                `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=059669&color=fff&size=80`
              }
              alt={doctor.name}
              className="w-12 h-12 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-gray-900 truncate">{doctor.name}</p>
              <p className="text-xs text-emerald-600 truncate">{doctor.specialization}</p>
            </div>
            <button
              onClick={onEditProfile}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors shrink-0"
              title="Edit profile"
            >
              <Pencil size={14} />
            </button>
          </div>
          <div className="space-y-1 text-xs text-gray-500">
            <p className="flex items-center gap-1.5"><Mail size={11} />{doctor.email}</p>
            {doctor.phone && <p className="flex items-center gap-1.5"><Phone size={11} /><PhoneDisplay phone={doctor.phone} /></p>}
            <p className="flex items-center gap-1.5 text-gray-400">{doctor.experienceYears} yrs experience</p>
            {doctor.consultationFee > 0 && (
              <p className="flex items-center gap-1.5 text-gray-400">₹{doctor.consultationFee} consultation fee</p>
            )}
            {doctor.bio && (
              <p className="mt-2 text-gray-400 line-clamp-2 leading-relaxed">{doctor.bio}</p>
            )}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-gray-800 mb-4">Overview</h3>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-gray-50">
              <span className="flex items-center gap-2 text-sm text-gray-600">
                <CalendarSearch size={15} className="text-gray-400" />
                Total
              </span>
              <span className="text-sm font-bold text-gray-900">{stats.total}</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-blue-50">
              <span className="flex items-center gap-2 text-sm text-blue-700">
                <AlarmClock size={15} className="text-blue-500" />
                Upcoming
              </span>
              <span className="text-sm font-bold text-blue-700">{stats.upcoming}</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-emerald-50">
              <span className="flex items-center gap-2 text-sm text-emerald-700">
                <CheckCircle2 size={15} className="text-emerald-500" />
                Completed
              </span>
              <span className="text-sm font-bold text-emerald-700">{stats.completed}</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-red-50">
              <span className="flex items-center gap-2 text-sm text-red-600">
                <XCircle size={15} className="text-red-400" />
                Cancelled
              </span>
              <span className="text-sm font-bold text-red-600">{stats.cancelled}</span>
            </div>
          </div>
        )}
      </div>

      {/* Next appointment */}
      {!isLoading && nextAppt && (
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Next Patient</h3>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
              <User size={16} className="text-blue-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{nextAppt.patient?.name}</p>
              <p className="text-xs text-gray-400 truncate">{nextAppt.patient?.email}</p>
            </div>
          </div>
          <div className="mt-3 space-y-1 text-xs text-gray-600">
            <p className="flex items-center gap-1.5">
              <Calendar size={11} className="text-gray-400" />
              {formatDate(nextAppt.appointmentDate)}
            </p>
            <p className="flex items-center gap-1.5">
              <Clock size={11} className="text-gray-400" />
              {fmt12(nextAppt.startTime)} – {fmt12(nextAppt.endTime)}
            </p>
          </div>
          <div className="mt-3">
            <StatusBadge status={nextAppt.status} />
          </div>
        </div>
      )}
    </aside>
  );
}

export function DoctorDashboard() {
  usePageTitle('Doctor Dashboard');
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { doctor, doctorLogout, setDoctor } = useDoctorAuth();
  const [filter, setFilter] = useState<FilterValue>('all');
  const [search, setSearch] = useState('');
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['doctor-appointments'],
    queryFn: doctorApi.getAppointments,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'confirmed' | 'completed' }) =>
      doctorApi.updateAppointmentStatus(id, status),
    onSuccess: () => {
      toast.success('Appointment updated.');
      qc.invalidateQueries({ queryKey: ['doctor-appointments'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Could not update appointment.');
    },
  });

  function handleLogout() {
    doctorLogout();
    navigate('/doctor-login');
  }

  const now = new Date();
  const q = search.toLowerCase();
  const filtered = appointments.filter((a) => {
    const apptDate = new Date(`${a.appointmentDate}T${a.endTime}`);
    if (filter === 'upcoming' && !(apptDate >= now && a.status !== 'cancelled')) return false;
    if (filter === 'past' && !(apptDate < now || a.status === 'cancelled' || a.status === 'completed')) return false;
    if (search && !a.patient?.name?.toLowerCase().includes(q) && !a.patient?.email?.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-emerald-700 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-sm">
            <Stethoscope size={18} className="text-emerald-300" />
            DocBook
          </Link>
          <span className="text-sm text-emerald-200 hidden sm:block">Doctor Portal</span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-emerald-200 hover:text-white transition-colors ml-auto"
          >
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </div>

      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <PageHeader
            title="My Appointments"
            subtitle={
              isLoading
                ? 'Loading...'
                : `${appointments.length} total appointment${appointments.length !== 1 ? 's' : ''}`
            }
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 min-w-0 space-y-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <FilterTabs options={FILTER_OPTIONS} value={filter} onChange={setFilter} />
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search by patient name..."
                className="sm:max-w-xs sm:ml-auto"
              />
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <AppointmentCardSkeleton key={i} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No appointments found"
                description={
                  search
                    ? 'No appointments match your search.'
                    : `You have no ${filter !== 'all' ? filter : ''} appointments yet.`
                }
              />
            ) : (
              <div className="space-y-4">
                {filtered.map((appt) => (
                  <AppointmentCard
                    key={appt.id}
                    appt={appt}
                    onConfirm={() => statusMutation.mutate({ id: appt.id, status: 'confirmed' })}
                    onComplete={() => statusMutation.mutate({ id: appt.id, status: 'completed' })}
                  />
                ))}
              </div>
            )}
          </div>

          <StatsSidebar
            appointments={appointments}
            isLoading={isLoading}
            doctor={doctor}
            onEditProfile={() => setEditProfileOpen(true)}
          />
        </div>
      </div>

      {doctor && (
        <EditProfileModal
          doctor={doctor}
          isOpen={editProfileOpen}
          onClose={() => setEditProfileOpen(false)}
          onSaved={setDoctor}
        />
      )}
    </div>
  );
}
