import { useState } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, ChevronLeft, Clock, Mail, Phone, BadgeCheck, Pencil } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { PhoneDisplay } from '../../components/ui/PhoneDisplay';
import { doctorPhotoUrl } from '../../api/files';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { adminApi } from '../../api/admin';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { PageHeader } from '../../components/ui/PageHeader';
import { ErrorAlert } from '../../components/ui/ErrorAlert';
import { EmptyState } from '../../components/ui/EmptyState';
import { ScheduleCardSkeleton } from '../../components/ui/Skeleton';
import type { DoctorSchedule } from '../../types';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const scheduleSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Format: HH:MM'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Format: HH:MM'),
  slotDuration: z.number().int().min(10).max(120),
});
type ScheduleForm = z.infer<typeof scheduleSchema>;

export function AdminSchedules() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const { data: doctors = [] } = useQuery({
    queryKey: ['admin-doctors'],
    queryFn: adminApi.getDoctors,
  });
  const doctor = doctors.find((d) => d.id === doctorId);
  usePageTitle(doctor ? `${doctor.name} — Schedules` : 'Schedules');
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editSchedule, setEditSchedule] = useState<DoctorSchedule | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: schedules = [], isLoading } = useQuery({
    queryKey: ['admin-schedules', doctorId],
    queryFn: () => adminApi.getSchedules(doctorId!),
    enabled: !!doctorId,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleForm>({ resolver: zodResolver(scheduleSchema) });

  function openCreate() {
    setEditSchedule(null);
    reset({ dayOfWeek: 1, startTime: '09:00', endTime: '17:00', slotDuration: 30 });
    setModalOpen(true);
  }

  function openEdit(s: DoctorSchedule) {
    setEditSchedule(s);
    reset({ dayOfWeek: s.dayOfWeek, startTime: s.startTime, endTime: s.endTime, slotDuration: s.slotDuration });
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (data: ScheduleForm) =>
      editSchedule
        ? adminApi.updateSchedule(editSchedule.id, data)
        : adminApi.createSchedule(doctorId!, data),
    onSuccess: () => {
      toast.success(editSchedule ? 'Schedule updated.' : 'Schedule added.');
      qc.invalidateQueries({ queryKey: ['admin-schedules', doctorId] });
      setModalOpen(false);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Error saving schedule.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteSchedule,
    onSuccess: () => {
      toast.success('Schedule deleted.');
      qc.invalidateQueries({ queryKey: ['admin-schedules', doctorId] });
      setDeleteId(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Could not delete schedule.');
    },
  });

  const sorted = [...schedules].sort((a, b) => a.dayOfWeek - b.dayOfWeek);

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/admin/doctors')}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        <ChevronLeft size={18} />
        Back to Doctors
      </button>

      {doctor && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-5">
          <div className="relative shrink-0">
            <img
              src={doctorPhotoUrl(doctor)}
              alt={doctor.name}
              className="w-16 h-16 rounded-full object-cover ring-2 ring-gray-100"
            />
            {doctor.isActive && (
              <BadgeCheck
                size={16}
                className="absolute -bottom-0.5 -right-0.5 text-blue-600 bg-white rounded-full"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-lg font-semibold text-gray-900">{doctor.name}</h2>
              <Badge variant="blue">{doctor.specialization}</Badge>
              <span
                className={`text-xs font-medium ${
                  doctor.isActive ? 'text-emerald-600' : 'text-red-500'
                }`}
              >
                {doctor.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <Clock size={13} className="text-gray-400" />
                {doctor.experienceYears} yrs experience
              </span>
              <span className="flex items-center gap-1.5">
                <Mail size={13} className="text-gray-400" />
                {doctor.email}
              </span>
              {doctor.phone && (
                <span className="flex items-center gap-1.5">
                  <Phone size={13} className="text-gray-400" />
                  <PhoneDisplay phone={doctor.phone} />
                </span>
              )}
              <span className="font-medium text-gray-700">₹{doctor.consultationFee} / visit</span>
            </div>
          </div>
        </div>
      )}

      <PageHeader
        title="Schedules"
        subtitle="Manage working hours and slot durations"
        action={
          <Button onClick={openCreate} className="gap-2">
            <Plus size={16} />
            Add Schedule
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <ScheduleCardSkeleton key={i} />)}
        </div>
      ) : schedules.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No schedules yet"
          description="Add working hours to enable patient bookings."
          action={<Button onClick={openCreate}>Add First Schedule</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map((s) => (
            <div key={s.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{DAY_NAMES[s.dayOfWeek]}</h3>
                  <span className={`text-xs font-medium ${s.isActive ? 'text-emerald-600' : 'text-gray-400'}`}>
                    {s.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(s)}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteId(s.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock size={13} className="text-gray-400" />
                  {s.startTime} – {s.endTime}
                </div>
                <div className="text-xs text-gray-400">
                  {s.slotDuration} min slots ·{' '}
                  {Math.floor(
                    (parseInt(s.endTime.split(':')[0]) * 60 + parseInt(s.endTime.split(':')[1]) -
                      (parseInt(s.startTime.split(':')[0]) * 60 + parseInt(s.startTime.split(':')[1]))) /
                      s.slotDuration,
                  )}{' '}
                  slots/day
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editSchedule ? 'Edit Schedule' : 'Add Schedule'}
      >
        <form onSubmit={handleSubmit((d) => saveMutation.mutate(d))} className="space-y-4">
          {saveMutation.isError && (
            <ErrorAlert
              message={(saveMutation.error as any)?.response?.data?.message ?? 'Error saving schedule'}
            />
          )}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Day of Week</label>
            <select
              {...register('dayOfWeek', { valueAsNumber: true })}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {DAY_NAMES.map((name, idx) => (
                <option key={idx} value={idx}>{name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Time" type="time" error={errors.startTime?.message} {...register('startTime')} />
            <Input label="End Time" type="time" error={errors.endTime?.message} {...register('endTime')} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Slot Duration (minutes)</label>
            <select
              {...register('slotDuration', { valueAsNumber: true })}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {[10, 15, 20, 30, 45, 60, 90, 120].map((d) => (
                <option key={d} value={d}>{d} minutes</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting || saveMutation.isPending}>
              {editSchedule ? 'Save Changes' : 'Add Schedule'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Delete Schedule?"
        message="Patients won't be able to book on this day."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleteId!)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
