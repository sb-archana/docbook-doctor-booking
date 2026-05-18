import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, User, Mail, Phone, CalendarDays } from 'lucide-react';
import { adminApi } from '../../api/admin';
import { usePageTitle } from '../../hooks/usePageTitle';
import { StatusBadge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { fmt12 } from '../../utils/time';

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value?: string | null }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-gray-400">
        <Icon size={16} />
      </div>
      <div>
        <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">{label}</p>
        <p className="text-sm text-gray-800 mt-0.5">{value ?? <span className="text-gray-300">—</span>}</p>
      </div>
    </div>
  );
}

export function AdminPatientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: patient, isLoading } = useQuery({
    queryKey: ['admin-patient', id],
    queryFn: () => adminApi.getPatient(id!),
    enabled: !!id,
  });

  usePageTitle(patient ? `Patient – ${patient.name}` : 'Patient Details');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/admin/patients')}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
          aria-label="Back to patients"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          {isLoading ? (
            <Skeleton className="h-6 w-48" />
          ) : (
            <h1 className="text-xl font-semibold text-gray-900">{patient?.name}</h1>
          )}
          <p className="text-sm text-gray-400 mt-0.5">Patient details &amp; appointment history</p>
        </div>
      </div>

      {/* Patient info card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Profile</h2>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-4 w-64" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <InfoRow icon={User} label="Name" value={patient?.name} />
            <InfoRow icon={Mail} label="Email" value={patient?.email} />
            <InfoRow icon={Phone} label="Phone" value={patient?.phone} />
            <InfoRow
              icon={CalendarDays}
              label="Registered"
              value={patient ? new Date(patient.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' }) : undefined}
            />
          </div>
        )}
      </div>

      {/* Appointments */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Appointments
            {!isLoading && patient && (
              <span className="ml-2 text-gray-400 normal-case font-normal">({patient.appointments.length})</span>
            )}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Time</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Doctor</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Specialization</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 5 }).map((__, j) => (
                        <td key={j} className="px-5 py-4"><Skeleton className="h-4 w-24" /></td>
                      ))}
                    </tr>
                  ))
                : patient?.appointments.map((appt) => (
                    <tr key={appt.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4 font-medium text-gray-900 whitespace-nowrap">
                        {new Date(appt.appointmentDate).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                      </td>
                      <td className="px-5 py-4 text-gray-600 whitespace-nowrap hidden sm:table-cell">
                        {fmt12(appt.startTime)}
                      </td>
                      <td className="px-5 py-4 text-gray-800">{appt.doctor?.name}</td>
                      <td className="px-5 py-4 text-gray-500 hidden md:table-cell">{appt.doctor?.specialization}</td>
                      <td className="px-5 py-4">
                        <StatusBadge status={appt.status} />
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
          {!isLoading && patient?.appointments.length === 0 && (
            <EmptyState
              icon={CalendarDays}
              title="No appointments yet"
              description="This patient hasn't booked any appointments."
              className="rounded-none border-0"
            />
          )}
        </div>
      </div>
    </div>
  );
}
