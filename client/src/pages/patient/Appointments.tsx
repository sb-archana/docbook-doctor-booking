import { useState } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, X, Stethoscope, CheckCircle2, XCircle, AlarmClock, CalendarSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SearchInput } from '../../components/ui/SearchInput';
import { toast } from 'sonner';
import { appointmentsApi } from '../../api/appointments';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterTabs } from '../../components/ui/FilterTabs';
import { EmptyState } from '../../components/ui/EmptyState';
import { AppointmentCardSkeleton } from '../../components/ui/Skeleton';
import type { Appointment } from '../../types';
import { fmt12, formatDate } from '../../utils/time';

type FilterValue = 'all' | 'upcoming' | 'past';

const FILTER_OPTIONS: { label: string; value: FilterValue }[] = [
  { label: 'All', value: 'all' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Past', value: 'past' },
];

function AppointmentCard({ appt, onCancel }: { appt: Appointment; onCancel: () => void }) {
  const isPast = new Date(`${appt.appointmentDate}T${appt.endTime}`) < new Date();
  const canCancel = !isPast && appt.status !== 'cancelled' && appt.status !== 'completed';

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <img
          src={
            appt.doctor?.imageUrl ??
            `https://ui-avatars.com/api/?name=${encodeURIComponent(appt.doctor?.name ?? 'D')}&background=2563eb&color=fff&size=80`
          }
          alt={appt.doctor?.name}
          className="w-14 h-14 rounded-xl object-cover shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-gray-900">{appt.doctor?.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{appt.doctor?.specialization}</p>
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
            {appt.doctor?.consultationFee && (
              <span className="flex items-center gap-1.5 font-medium text-gray-800">
                ₹{appt.doctor.consultationFee}
              </span>
            )}
          </div>
          {appt.notes && (
            <p className="mt-2 text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2 line-clamp-2">{appt.notes}</p>
          )}
        </div>
      </div>
      {canCancel && (
        <div className="mt-4 pt-4 border-t border-gray-50 flex justify-end">
          <Button variant="danger" size="sm" onClick={onCancel} className="gap-1">
            <X size={13} />
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}

function ActivitySidebar({ appointments, isLoading }: { appointments: Appointment[]; isLoading: boolean }) {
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
    .sort((a, b) =>
      new Date(`${a.appointmentDate}T${a.startTime}`).getTime() -
      new Date(`${b.appointmentDate}T${b.startTime}`).getTime(),
    )[0];

  return (
    <aside className="w-full lg:w-72 shrink-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
      {/* Stats card */}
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
        <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Next Appointment</h3>
          <div className="flex items-center gap-3">
            <img
              src={
                nextAppt.doctor?.imageUrl ??
                `https://ui-avatars.com/api/?name=${encodeURIComponent(nextAppt.doctor?.name ?? 'D')}&background=2563eb&color=fff&size=48`
              }
              alt={nextAppt.doctor?.name}
              className="w-10 h-10 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{nextAppt.doctor?.name}</p>
              <p className="text-xs text-gray-500 truncate">{nextAppt.doctor?.specialization}</p>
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
          <div className="mt-3"><StatusBadge status={nextAppt.status} /></div>
        </div>
      )}

      {/* Quick action */}
      <div className="bg-linear-to-br from-blue-600 to-indigo-700 rounded-2xl p-5 text-white">
        <div className="flex items-center gap-2 mb-2">
          <Stethoscope size={18} className="text-blue-200" />
          <h3 className="text-sm font-semibold">Book a Consultation</h3>
        </div>
        <p className="text-xs text-blue-200 mb-4 leading-relaxed">
          Browse verified specialists and schedule your next appointment.
        </p>
        <Link to="/doctors">
          <Button size="sm" className="w-full bg-white text-blue-700 hover:bg-blue-50 border-0 font-semibold">
            Find a Doctor
          </Button>
        </Link>
      </div>
    </aside>
  );
}

export function Appointments() {
  usePageTitle('My Appointments');
  const qc = useQueryClient();
  const [cancelConfirm, setCancelConfirm] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterValue>('all');
  const [search, setSearch] = useState('');

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['my-appointments'],
    queryFn: appointmentsApi.getMyAppointments,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => appointmentsApi.cancel(id),
    onSuccess: () => {
      toast.success('Appointment cancelled.');
      qc.invalidateQueries({ queryKey: ['my-appointments'] });
      setCancelConfirm(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Could not cancel appointment.');
    },
  });

  const now = new Date();
  const q = search.toLowerCase();
  const filtered = appointments.filter((a) => {
    const apptDate = new Date(`${a.appointmentDate}T${a.endTime}`);
    if (filter === 'upcoming' && !(apptDate >= now && a.status !== 'cancelled')) return false;
    if (filter === 'past' && !(apptDate < now || a.status === 'cancelled' || a.status === 'completed')) return false;
    if (search && !a.doctor?.name?.toLowerCase().includes(q) && !a.doctor?.specialization?.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <PageHeader
            title="My Appointments"
            subtitle={isLoading ? 'Loading...' : `${appointments.length} total appointment${appointments.length !== 1 ? 's' : ''}`}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <FilterTabs options={FILTER_OPTIONS} value={filter} onChange={setFilter} />
              <SearchInput value={search} onChange={setSearch} placeholder="Search by doctor..." className="sm:max-w-xs sm:ml-auto" />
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
                description={search ? 'No appointments match your search.' : `You have no ${filter !== 'all' ? filter : ''} appointments yet.`}
              />
            ) : (
              <div className="space-y-4">
                {filtered.map((appt) => (
                  <AppointmentCard key={appt.id} appt={appt} onCancel={() => setCancelConfirm(appt.id)} />
                ))}
              </div>
            )}
          </div>

          {/* Activity sidebar */}
          <ActivitySidebar appointments={appointments} isLoading={isLoading} />
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!cancelConfirm}
        title="Cancel Appointment?"
        message="This action cannot be undone. The slot will be released for other patients."
        confirmLabel="Cancel It"
        cancelLabel="Keep"
        isLoading={cancelMutation.isPending}
        onConfirm={() => cancelMutation.mutate(cancelConfirm!)}
        onCancel={() => setCancelConfirm(null)}
      />
    </div>
  );
}
