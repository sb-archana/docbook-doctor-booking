import { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X, Search as SearchIcon } from 'lucide-react';
import { doctorsApi } from '../../api/doctors';
import { DoctorCard } from '../../components/DoctorCard';
import { DoctorCardSkeleton } from '../../components/ui/Skeleton';
import { Pagination } from '../../components/ui/Pagination';
import { SearchInput } from '../../components/ui/SearchInput';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';

const LIMIT = 12;

export function Doctors() {
  usePageTitle('Find a Doctor');
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [specialization, setSpecialization] = useState(searchParams.get('specialization') ?? '');
  const [page, setPage] = useState(1);

  const { data: specs = [] } = useQuery({
    queryKey: ['specializations'],
    queryFn: doctorsApi.getSpecializations,
    staleTime: Infinity,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['doctors', { search, specialization, page }],
    queryFn: () => doctorsApi.list({ search, specialization, page, limit: LIMIT }),
    staleTime: 30000,
    placeholderData: (prev) => prev,
  });

  useEffect(() => {
    const sp: Record<string, string> = {};
    if (search) sp.search = search;
    if (specialization) sp.specialization = specialization;
    setSearchParams(sp, { replace: true });
    setPage(1);
  }, [search, specialization]);

  const totalPages = data ? Math.ceil(data.total / data.limit) : 0;
  const hasFilters = search || specialization;

  function clearFilters() {
    setSearch('');
    setSpecialization('');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Find a Doctor</h1>
          <p className="text-gray-500 text-sm">Browse {data?.total ?? '—'} verified specialists</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters sidebar */}
          <aside className="w-full lg:w-64 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-24 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <SlidersHorizontal size={16} />
                  Filters
                </h3>
                {hasFilters && (
                  <button onClick={clearFilters} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                    <X size={12} />
                    Clear
                  </button>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">Search</label>
                <SearchInput value={search} onChange={setSearch} placeholder="Doctor name..." />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
                  Specialization
                </label>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  <button
                    onClick={() => setSpecialization('')}
                    className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                      !specialization ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    All
                  </button>
                  {specs.map((spec) => (
                    <button
                      key={spec}
                      onClick={() => setSpecialization(spec)}
                      className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                        specialization === spec ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {Array.from({ length: LIMIT }).map((_, i) => (
                  <DoctorCardSkeleton key={i} />
                ))}
              </div>
            ) : !data?.doctors.length ? (
              <EmptyState
                icon={SearchIcon}
                title="No doctors found"
                description="Try adjusting your filters to find available doctors."
                action={<Button variant="outline" onClick={clearFilters}>Clear Filters</Button>}
              />
            ) : (
              <>
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {data.doctors.map((doctor) => (
                    <DoctorCard key={doctor.id} doctor={doctor} />
                  ))}
                </div>
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
