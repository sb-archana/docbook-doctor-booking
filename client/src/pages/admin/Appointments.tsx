import { useState } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CalendarDays } from 'lucide-react';
import { adminApi } from '../../api/admin';
import { SearchInput } from '../../components/ui/SearchInput';
import { StatusBadge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { PageHeader } from '../../components/ui/PageHeader';
import { FilterTabs } from '../../components/ui/FilterTabs';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { AppointmentRowSkeleton } from '../../components/ui/Skeleton';
import type { AppointmentStatus } from '../../types';
import { fmt12 } from '../../utils/time';

const STATUS_OPTIONS: { label: string; value: string }[] = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Completed', value: 'completed' },
];

export function AdminAppointments() {
  usePageTitle('Appointments');
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pendingStatus, setPendingStatus] = useState<{ id: string; status: AppointmentStatus } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-appointments', { status: statusFilter, page }],
    queryFn: () => adminApi.getAppointments({ status: statusFilter || undefined, page }),
    placeholderData: (prev) => prev,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      adminApi.updateAppointmentStatus(id, status),
    onSuccess: (_, { status }) => {
      toast.success(`Appointment marked as ${status}.`);
      qc.invalidateQueries({ queryKey: ['admin-appointments'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Could not update appointment status.');
    },
  });

  const q = search.toLowerCase();
  const filtered = (data?.appointments ?? []).filter(
    (a) =>
      !search ||
      a.patient?.name?.toLowerCase().includes(q) ||
      a.patient?.email?.toLowerCase().includes(q) ||
      a.doctor?.name?.toLowerCase().includes(q) ||
      a.doctor?.specialization?.toLowerCase().includes(q),
  );
  const totalPages = data ? Math.ceil(data.total / data.limit) : 0;

  function handleFilterChange(value: string) {
    setStatusFilter(value);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        subtitle={data ? `${data.total} total appointment${data.total !== 1 ? 's' : ''}` : 'Loading...'}
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <FilterTabs options={STATUS_OPTIONS} value={statusFilter} onChange={handleFilterChange} />
        <SearchInput value={search} onChange={setSearch} placeholder="Search patient or doctor..." className="sm:max-w-xs sm:ml-auto" />
      </div>

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Patient</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Doctor</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Date & Time</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {Array.from({ length: 8 }).map((_, i) => <AppointmentRowSkeleton key={i} />)}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Patient</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Doctor</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Date & Time</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((appt) => (
                    <tr key={appt.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">{appt.patient?.name}</p>
                        <p className="text-xs text-gray-400 hidden sm:block">{appt.patient?.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">{appt.doctor?.name}</p>
                        <p className="text-xs text-gray-400">{appt.doctor?.specialization}</p>
                      </td>
                      <td className="px-5 py-4 hidden sm:table-cell">
                        <p className="text-gray-800">{appt.appointmentDate}</p>
                        <p className="text-xs text-gray-400">{fmt12(appt.startTime)} – {fmt12(appt.endTime)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={appt.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <select
                          value={appt.status}
                          onChange={(e) =>
                            setPendingStatus({ id: appt.id, status: e.target.value as AppointmentStatus })
                          }
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        >
                          {(['pending', 'confirmed', 'cancelled', 'completed'] as AppointmentStatus[]).map((s) => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filtered.length && (
                <EmptyState
                  icon={CalendarDays}
                  title="No appointments found"
                  description={search ? 'No results for your search.' : statusFilter ? `No ${statusFilter} appointments.` : 'No appointments have been made yet.'}
                  className="rounded-none border-0"
                />
              )}
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>Page {page} of {totalPages} · {data?.total} total</span>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={!!pendingStatus}
        title="Change Status?"
        message={`Are you sure you want to change the status to "${pendingStatus?.status}"?`}
        confirmLabel="Yes, Change"
        cancelLabel="Cancel"
        variant="primary"
        isLoading={updateStatusMutation.isPending}
        onConfirm={() => {
          if (pendingStatus) updateStatusMutation.mutate(pendingStatus);
          setPendingStatus(null);
        }}
        onCancel={() => setPendingStatus(null)}
      />
    </div>
  );
}
