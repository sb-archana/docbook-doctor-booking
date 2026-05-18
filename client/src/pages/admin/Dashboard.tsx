import { usePageTitle } from '../../hooks/usePageTitle';
import { useQuery } from '@tanstack/react-query';
import { Users, UserRound, CalendarDays, TrendingUp, ClipboardList, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import { StatCard } from '../../components/ui/StatCard';
import { StatCardSkeleton, DashboardRecentRowSkeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/Badge';
import { fmt12 } from '../../utils/time';

export function Dashboard() {
  usePageTitle('Dashboard');
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: adminApi.getStats,
    refetchInterval: 30000,
  });

  const { data: appointmentsData, isLoading: apptLoading } = useQuery({
    queryKey: ['admin-appointments', {}],
    queryFn: () => adminApi.getAppointments({ limit: 8 } as any),
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              label="Active Doctors"
              value={stats?.totalDoctors ?? 0}
              icon={UserRound}
              iconColor="text-blue-600"
              iconBg="bg-blue-50"
            />
            <StatCard
              label="Total Patients"
              value={stats?.totalPatients ?? 0}
              icon={Users}
              iconColor="text-emerald-600"
              iconBg="bg-emerald-50"
            />
            <StatCard
              label="Total Appointments"
              value={stats?.totalAppointments ?? 0}
              icon={CalendarDays}
              iconColor="text-purple-600"
              iconBg="bg-purple-50"
            />
            <StatCard
              label="Today's Appointments"
              value={stats?.todayCount ?? 0}
              icon={ClipboardList}
              iconColor="text-amber-600"
              iconBg="bg-amber-50"
            />
          </>
        )}
      </div>

      {/* Revenue card */}
      <div className="bg-linear-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <TrendingUp size={20} className="text-blue-200" />
          <span className="text-blue-100 text-sm font-medium">Total Revenue (Completed)</span>
        </div>
        {statsLoading ? (
          <div className="h-10 w-32 bg-white/20 rounded-lg animate-pulse" />
        ) : (
          <div className="text-4xl font-bold">₹{(stats?.totalRevenue ?? 0).toLocaleString('en-IN')}</div>
        )}
        <p className="text-blue-200 text-sm mt-1">From completed consultations</p>
      </div>

      {/* Recent Appointments */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Appointments</h2>
          <Link to="/admin/appointments" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {apptLoading ? (
          <div className="divide-y divide-gray-50">
            {Array.from({ length: 5 }).map((_, i) => (
              <DashboardRecentRowSkeleton key={i} />
            ))}
          </div>
        ) : !appointmentsData?.appointments.length ? (
          <div className="text-center py-10 text-gray-400 text-sm">No appointments yet.</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {appointmentsData.appointments.map((appt) => (
              <div key={appt.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{appt.patient?.name}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {appt.doctor?.name} · {appt.doctor?.specialization}
                  </p>
                </div>
                <div className="text-right text-xs text-gray-500 hidden sm:block">
                  <p>{appt.appointmentDate}</p>
                  <p>{fmt12(appt.startTime)}</p>
                </div>
                <StatusBadge status={appt.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
