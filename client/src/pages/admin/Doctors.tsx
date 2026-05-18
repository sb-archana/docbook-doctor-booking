import { useState, useEffect, useRef } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, CalendarDays, BadgeCheck, Upload, X, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DoctorViewDrawer } from '../../components/DoctorViewDrawer';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { adminApi } from '../../api/admin';
import { uploadFile, doctorPhotoUrl } from '../../api/files';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { PageHeader } from '../../components/ui/PageHeader';
import { SearchInput } from '../../components/ui/SearchInput';
import { ErrorAlert } from '../../components/ui/ErrorAlert';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { DoctorRowSkeleton } from '../../components/ui/Skeleton';
import type { Doctor } from '../../types';

const ITEMS_PER_PAGE = 10;

const doctorSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  specialization: z.string().min(2),
  bio: z.string().optional(),
  experienceYears: z.number().int().min(0),
  consultationFee: z.number().int().min(0),
  isActive: z.boolean(),
});
type DoctorForm = z.infer<typeof doctorSchema>;

const SPECS = [
  'Cardiologist', 'Dermatologist', 'Neurologist', 'Orthopedic',
  'Pediatrician', 'Psychiatrist', 'General Physician', 'Gynecologist',
  'ENT Specialist', 'Ophthalmologist', 'Urologist', 'Oncologist',
];

export function AdminDoctors() {
  usePageTitle('Doctors');
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editDoctor, setEditDoctor] = useState<Doctor | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [pendingFileId, setPendingFileId] = useState<number | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [viewDoctor, setViewDoctor] = useState<Doctor | null>(null);

  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ['admin-doctors'],
    queryFn: adminApi.getDoctors,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<DoctorForm>({ resolver: zodResolver(doctorSchema) });

  const isActive = watch('isActive');

  useEffect(() => { setPage(1); }, [search]);

  function openCreate() {
    setEditDoctor(null);
    reset({ experienceYears: 0, consultationFee: 500, isActive: true });
    setPhotoPreview(null);
    setPendingFileId(null);
    setModalOpen(true);
  }

  function openEdit(doc: Doctor) {
    setEditDoctor(doc);
    reset({
      name: doc.name,
      email: doc.email,
      phone: doc.phone ?? '',
      specialization: doc.specialization,
      bio: doc.bio ?? '',
      experienceYears: doc.experienceYears,
      consultationFee: doc.consultationFee,
      isActive: doc.isActive,
    });
    setPhotoPreview(doctorPhotoUrl(doc));
    setPendingFileId(doc.photoFileId ?? null);
    setModalOpen(true);
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoUploading(true);
    try {
      const id = await uploadFile(file);
      setPendingFileId(id);
    } catch {
      toast.error('Failed to upload photo.');
      setPhotoPreview(null);
    } finally {
      setPhotoUploading(false);
    }
  }

  const saveMutation = useMutation({
    mutationFn: (data: DoctorForm) => {
      const payload = { ...data, photoFileId: pendingFileId ?? undefined };
      return editDoctor
        ? adminApi.updateDoctor(editDoctor.id, payload)
        : adminApi.createDoctor(payload);
    },
    onSuccess: () => {
      toast.success(editDoctor ? 'Doctor updated successfully.' : 'Doctor added successfully.');
      qc.invalidateQueries({ queryKey: ['admin-doctors'] });
      setModalOpen(false);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error saving doctor.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteDoctor,
    onSuccess: () => {
      toast.success('Doctor deleted.');
      qc.invalidateQueries({ queryKey: ['admin-doctors'] });
      setDeleteId(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Could not delete doctor.');
    },
  });

  const filtered = doctors.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.specialization.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctors"
        subtitle={`${doctors.length} registered doctor${doctors.length !== 1 ? 's' : ''}`}
        action={
          <Button onClick={openCreate} className="gap-2">
            <Plus size={16} />
            Add Doctor
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search by name or specialization..."
        className="max-w-sm"
      />

      <div className="flex gap-4 items-start">
        <div className="flex-1 min-w-0 space-y-4">
          {isLoading ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Doctor</th>
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Specialization</th>
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Experience</th>
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Fee</th>
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                      <th className="px-5 py-3.5" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {Array.from({ length: 6 }).map((_, i) => <DoctorRowSkeleton key={i} />)}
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
                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Doctor</th>
                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Specialization</th>
                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Experience</th>
                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Fee</th>
                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                        <th className="px-5 py-3.5" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {paginated.map((doc) => (
                        <tr
                          key={doc.id}
                          className={`hover:bg-gray-50 transition-colors cursor-pointer ${viewDoctor?.id === doc.id ? 'bg-indigo-50/60' : ''}`}
                          onClick={() => setViewDoctor(viewDoctor?.id === doc.id ? null : doc)}
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={doctorPhotoUrl(doc)}
                                alt={doc.name}
                                className="w-9 h-9 rounded-full object-cover"
                              />
                              <div>
                                <p className="font-medium text-gray-900">{doc.name}</p>
                                <p className="text-xs text-gray-400">{doc.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4"><Badge variant="blue">{doc.specialization}</Badge></td>
                          <td className="px-5 py-4 text-gray-600 hidden sm:table-cell">{doc.experienceYears} yrs</td>
                          <td className="px-5 py-4 font-medium text-gray-800 hidden md:table-cell">₹{doc.consultationFee}</td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center gap-1 text-xs font-medium ${doc.isActive ? 'text-emerald-700' : 'text-red-600'}`}>
                              {doc.isActive ? <BadgeCheck size={12} /> : null}
                              {doc.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setViewDoctor(viewDoctor?.id === doc.id ? null : doc)}
                                className={`p-1.5 rounded-lg transition-colors ${viewDoctor?.id === doc.id ? 'text-indigo-600 bg-indigo-50' : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                                title="View Details"
                              >
                                <Eye size={15} />
                              </button>
                              <Link
                                to={`/admin/doctors/${doc.id}/schedules`}
                                className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                title="Manage Schedules"
                              >
                                <CalendarDays size={15} />
                              </Link>
                              <button
                                onClick={() => openEdit(doc)}
                                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => setDeleteId(doc.id)}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {paginated.length === 0 && (
                    <EmptyState
                      icon={BadgeCheck}
                      title="No doctors found"
                      description={search ? 'Try a different search term.' : 'Add your first doctor to get started.'}
                      className="rounded-none border-0"
                    />
                  )}
                </div>
              </div>

              {filtered.length > 0 && (
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>
                    Showing {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
                  </span>
                  <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
                </div>
              )}
            </>
          )}
        </div>

        {viewDoctor && (
          <div className="hidden md:block w-72 shrink-0 sticky top-6">
            <DoctorViewDrawer doctor={viewDoctor} onClose={() => setViewDoctor(null)} />
          </div>
        )}
      </div>

      {/* Mobile bottom sheet */}
      {viewDoctor && (
        <div className="md:hidden">
          <DoctorViewDrawer variant="sheet" doctor={viewDoctor} onClose={() => setViewDoctor(null)} />
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editDoctor ? 'Edit Doctor' : 'Add Doctor'}
        size="xl"
      >
        <form onSubmit={handleSubmit((d) => saveMutation.mutate(d))} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {saveMutation.isError && (
            <ErrorAlert
              className="col-span-2"
              message={(saveMutation.error as any)?.response?.data?.message ?? 'Error saving doctor'}
            />
          )}
          <Input label="Full Name" placeholder="Dr. John Doe" error={errors.name?.message} {...register('name')} />
          <Input label="Email" type="email" placeholder="doctor@email.com" error={errors.email?.message} {...register('email')} />
          <Input label="Phone (optional)" placeholder="+91 99999 99999" {...register('phone')} />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Specialization</label>
            <select
              {...register('specialization')}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Select...</option>
              {SPECS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.specialization && <p className="text-xs text-red-600">{errors.specialization.message}</p>}
          </div>
          <Input label="Experience (years)" type="number" min={0} error={errors.experienceYears?.message} {...register('experienceYears', { valueAsNumber: true })} />
          <Input label="Consultation Fee (₹)" type="number" min={0} error={errors.consultationFee?.message} {...register('consultationFee', { valueAsNumber: true })} />
          <div className="col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-1 block">Profile Photo</label>
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0">
                <img
                  src={photoPreview ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(watch('name') || 'D')}&background=2563eb&color=fff&size=64`}
                  alt="Preview"
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-gray-100"
                />
                {photoPreview && (
                  <button
                    type="button"
                    onClick={() => { setPhotoPreview(null); setPendingFileId(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                    className="absolute -top-1 -right-1 bg-white rounded-full shadow p-0.5 text-gray-400 hover:text-red-500"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                />
                <Button
                  type="button"
                  variant="ghost"
                  className="gap-2 text-sm"
                  isLoading={photoUploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={14} />
                  {photoUploading ? 'Uploading…' : 'Upload Photo'}
                </Button>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 5 MB</p>
              </div>
            </div>
          </div>
          <div className="col-span-2 flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Bio</label>
            <textarea
              {...register('bio')}
              rows={3}
              placeholder="Brief professional bio..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
            />
          </div>
          <div className="col-span-2 flex items-center justify-between pt-2 border-t border-gray-100">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                onClick={() => setValue('isActive', !isActive)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  isActive ? 'bg-emerald-500' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform ${
                    isActive ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
              <span className="text-sm font-medium text-gray-700">
                {isActive ? 'Active' : 'Inactive'}
              </span>
            </label>
            <div className="flex gap-3">
              <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" isLoading={isSubmitting || saveMutation.isPending}>
                {editDoctor ? 'Save Changes' : 'Add Doctor'}
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Delete Doctor?"
        message="All schedules will be removed. This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleteId!)}
        onCancel={() => setDeleteId(null)}
      />

    </div>
  );
}
