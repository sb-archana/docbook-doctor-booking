import { clsx } from 'clsx';

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('bg-gray-200 rounded-lg animate-pulse', className)} />;
}

export function DoctorCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="bg-gray-100 animate-pulse p-6 flex items-center gap-4">
        <Skeleton className="w-16 h-16 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </div>
      <div className="p-5 space-y-4">
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-4/5" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-12" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function AppointmentCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-start gap-4">
        <Skeleton className="w-14 h-14 rounded-xl shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-48" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DoctorRowSkeleton() {
  return (
    <tr>
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <Skeleton className="w-9 h-9 rounded-full shrink-0" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>
      </td>
      <td className="px-5 py-4"><Skeleton className="h-5 w-24 rounded-full" /></td>
      <td className="px-5 py-4 hidden sm:table-cell"><Skeleton className="h-3.5 w-12" /></td>
      <td className="px-5 py-4 hidden md:table-cell"><Skeleton className="h-3.5 w-14" /></td>
      <td className="px-5 py-4"><Skeleton className="h-3.5 w-12" /></td>
      <td className="px-5 py-4">
        <div className="flex items-center justify-end gap-2">
          <Skeleton className="w-6 h-6 rounded-lg" />
          <Skeleton className="w-6 h-6 rounded-lg" />
          <Skeleton className="w-6 h-6 rounded-lg" />
        </div>
      </td>
    </tr>
  );
}

export function ScheduleCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-12" />
        </div>
        <div className="flex gap-1">
          <Skeleton className="w-7 h-7 rounded-lg" />
          <Skeleton className="w-7 h-7 rounded-lg" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-3 w-40" />
      </div>
    </div>
  );
}

export function AppointmentRowSkeleton() {
  return (
    <tr>
      <td className="px-5 py-4">
        <Skeleton className="h-3.5 w-28 mb-1.5" />
        <Skeleton className="h-3 w-36 hidden sm:block" />
      </td>
      <td className="px-5 py-4">
        <Skeleton className="h-3.5 w-28 mb-1.5" />
        <Skeleton className="h-3 w-20" />
      </td>
      <td className="px-5 py-4 hidden sm:table-cell">
        <Skeleton className="h-3.5 w-20 mb-1.5" />
        <Skeleton className="h-3 w-24" />
      </td>
      <td className="px-5 py-4"><Skeleton className="h-5 w-20 rounded-full" /></td>
      <td className="px-5 py-4 text-right"><Skeleton className="h-7 w-28 rounded-lg ml-auto" /></td>
    </tr>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="w-10 h-10 rounded-xl" />
      </div>
      <Skeleton className="h-9 w-20" />
    </div>
  );
}

export function DoctorDetailSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton className="h-5 w-32 mb-6" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-5">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <Skeleton className="h-24 w-full rounded-none" />
              <div className="px-6 pb-6 -mt-8 space-y-3">
                <Skeleton className="w-20 h-20 rounded-2xl" />
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-4/5" />
              </div>
              <div className="border-t border-gray-100 grid grid-cols-2 divide-x divide-gray-100">
                <div className="px-5 py-4 space-y-1.5">
                  <Skeleton className="h-5 w-8 mx-auto" />
                  <Skeleton className="h-3 w-16 mx-auto" />
                </div>
                <div className="px-5 py-4 space-y-1.5">
                  <Skeleton className="h-5 w-12 mx-auto" />
                  <Skeleton className="h-3 w-16 mx-auto" />
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
              <Skeleton className="h-6 w-48" />
              <div className="flex gap-2 overflow-hidden">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="shrink-0 w-14 h-16 rounded-xl" />
                ))}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardRecentRowSkeleton() {
  return (
    <div className="flex items-center gap-4 px-6 py-4">
      <div className="flex-1 min-w-0 space-y-1.5">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-3 w-48" />
      </div>
      <div className="hidden sm:block space-y-1.5 text-right">
        <Skeleton className="h-3 w-20 ml-auto" />
        <Skeleton className="h-3 w-14 ml-auto" />
      </div>
      <Skeleton className="h-5 w-20 rounded-full shrink-0" />
    </div>
  );
}
