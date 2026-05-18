import { useState } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import { SearchInput } from '../../components/ui/SearchInput';
import { PageHeader } from '../../components/ui/PageHeader';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';

const LIMIT = 20;

function PatientRowSkeleton() {
  return (
    <tr>
      <td className="px-5 py-4"><Skeleton className="h-4 w-36" /></td>
      <td className="px-5 py-4 hidden sm:table-cell"><Skeleton className="h-4 w-48" /></td>
      <td className="px-5 py-4 hidden md:table-cell"><Skeleton className="h-4 w-28" /></td>
      <td className="px-5 py-4 hidden lg:table-cell"><Skeleton className="h-4 w-32" /></td>
      <td className="px-5 py-4"><Skeleton className="h-4 w-12" /></td>
    </tr>
  );
}

export function AdminPatients() {
  usePageTitle('Patients');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-patients', page],
    queryFn: () => adminApi.getPatients({ page, limit: LIMIT }),
    placeholderData: (prev) => prev,
  });

  const q = search.toLowerCase();
  const filtered = (data?.data ?? []).filter(
    (p) =>
      !search ||
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      (p.phone ?? '').toLowerCase().includes(q),
  );
  const totalPages = data ? Math.ceil(data.total / data.limit) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patients"
        subtitle={data ? `${data.total} registered patient${data.total !== 1 ? 's' : ''}` : 'Loading...'}
      />

      <div className="flex justify-end">
        <SearchInput
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Search by name, email or phone..."
          className="max-w-xs w-full"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Email</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Phone</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Registered</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading
                ? Array.from({ length: 8 }).map((_, i) => <PatientRowSkeleton key={i} />)
                : filtered.map((patient) => (
                    <tr key={patient.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4 font-medium text-gray-900">{patient.name}</td>
                      <td className="px-5 py-4 text-gray-600 hidden sm:table-cell">{patient.email}</td>
                      <td className="px-5 py-4 text-gray-600 hidden md:table-cell">
                        {patient.phone ?? <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-5 py-4 text-gray-500 hidden lg:table-cell">
                        {new Date(patient.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/admin/patients/${patient.id}`}
                          className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline whitespace-nowrap"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
          {!isLoading && !filtered.length && (
            <EmptyState
              icon={Users}
              title="No patients found"
              description={search ? 'No results match your search.' : 'No patients have registered yet.'}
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
    </div>
  );
}
