import { useState, useCallback } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, BadgeCheck, Clock, CalendarDays, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { doctorsApi } from '../../api/doctors';
import { doctorPhotoUrl } from '../../api/files';
import { appointmentsApi } from '../../api/appointments';
import { SlotPicker } from '../../components/SlotPicker';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DoctorDetailSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useDoctorSlotUpdates } from '../../hooks/useSocket';
import { fmt12 } from '../../utils/time';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getNextDays(count: number): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export function DoctorDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: doctor, isLoading: doctorLoading } = useQuery({
    queryKey: ['doctor', id],
    queryFn: () => doctorsApi.getById(id!),
    enabled: !!id,
  });
  usePageTitle(doctor ? doctor.name : 'Doctor');
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const { data: slots = [], isLoading: slotsLoading, refetch: refetchSlots } = useQuery({
    queryKey: ['slots', id, selectedDate],
    queryFn: () => doctorsApi.getSlots(id!, selectedDate),
    enabled: !!id && !!selectedDate,
    staleTime: 10000,
  });

  const handleSlotUpdate = useCallback(() => { refetchSlots(); }, [refetchSlots]);
  useDoctorSlotUpdates(id, handleSlotUpdate);

  const bookMutation = useMutation({
    mutationFn: () =>
      appointmentsApi.book({
        doctorId: id!,
        appointmentDate: selectedDate,
        startTime: selectedSlot!,
        notes: notes || undefined,
      }),
    onSuccess: () => {
      toast.success('Appointment booked successfully!');
      setBookingSuccess(true);
      setSelectedSlot(null);
      refetchSlots();
      qc.invalidateQueries({ queryKey: ['my-appointments'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Booking failed. Please try again.');
    },
  });

  const days = getNextDays(14);

  if (doctorLoading) return <DoctorDetailSkeleton />;
  if (!doctor) return <div className="text-center py-20 text-gray-400">Doctor not found.</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors"
        >
          <ChevronLeft size={18} />
          Back to Doctors
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Doctor Profile */}
          <div className="lg:col-span-1 space-y-5">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-linear-to-br from-blue-600 to-indigo-700 px-6 pt-8 pb-16" />
              <div className="px-6 pb-6 -mt-10">
                <div className="flex items-end gap-4 mb-4">
                  <img
                    src={doctorPhotoUrl(doctor)}
                    alt={doctor.name}
                    className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md"
                  />
                  <BadgeCheck size={20} className="text-blue-600 mb-1" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">{doctor.name}</h1>
                <Badge variant="blue" className="mt-1">{doctor.specialization}</Badge>
                <p className="text-sm text-gray-500 mt-3 leading-relaxed">{doctor.bio}</p>
              </div>

              <div className="border-t border-gray-100 grid grid-cols-2 divide-x divide-gray-100">
                <div className="px-5 py-4 text-center">
                  <div className="text-lg font-bold text-gray-900">{doctor.experienceYears}</div>
                  <div className="text-xs text-gray-500">Years Exp.</div>
                </div>
                <div className="px-5 py-4 text-center">
                  <div className="text-lg font-bold text-gray-900">₹{doctor.consultationFee}</div>
                  <div className="text-xs text-gray-500">Consult Fee</div>
                </div>
              </div>
            </div>

            {doctor.schedules && doctor.schedules.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide flex items-center gap-2">
                  <Clock size={14} />
                  Working Hours
                </h3>
                <div className="space-y-2">
                  {doctor.schedules
                    .slice()
                    .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
                    .map((s) => (
                      <div key={s.id} className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">{DAY_NAMES[s.dayOfWeek]}</span>
                        <span className="font-medium text-gray-800">{s.startTime} – {s.endTime}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking Panel */}
          <div className="lg:col-span-2">
            {bookingSuccess ? (
              <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-10 text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BadgeCheck size={32} className="text-emerald-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Appointment Booked!</h2>
                <p className="text-gray-500 text-sm mb-6">
                  Your appointment with {doctor.name} has been confirmed.
                </p>
                <div className="flex gap-3 justify-center">
                  <Button variant="outline" onClick={() => setBookingSuccess(false)}>
                    Book Another
                  </Button>
                  <Button onClick={() => navigate('/appointments')}>
                    View Appointments
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                <h2 className="font-bold text-gray-900 text-lg">Book an Appointment</h2>

                {/* Date Picker */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <CalendarDays size={15} />
                    Select Date
                  </label>
                  <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                    {days.map((day) => {
                      const d = new Date(day + 'T00:00:00');
                      const isSelected = selectedDate === day;
                      const isToday = day === new Date().toISOString().split('T')[0];
                      return (
                        <button
                          key={day}
                          onClick={() => { setSelectedDate(day); setSelectedSlot(null); }}
                          className={`shrink-0 flex flex-col items-center px-3.5 py-3 rounded-xl text-xs font-medium transition-all border ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                              : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
                          }`}
                        >
                          <span className="text-xs opacity-75">{DAY_NAMES[d.getDay()]}</span>
                          <span className="text-base font-bold">{d.getDate()}</span>
                          {isToday && <span className="text-xs opacity-75">Today</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Slot Picker */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <Clock size={15} />
                    Available Time Slots
                  </label>
                  <SlotPicker
                    slots={slots}
                    selectedSlot={selectedSlot}
                    onSelect={setSelectedSlot}
                    isLoading={slotsLoading}
                  />
                </div>

                {selectedSlot && (
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <FileText size={15} />
                      Notes (optional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Describe your symptoms or reason for visit..."
                      rows={3}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                    />
                  </div>
                )}

                <div className="border-t border-gray-100 pt-5">
                  {!user ? (
                    <div className="text-center space-y-3">
                      <p className="text-sm text-gray-500">Sign in to book an appointment</p>
                      <Button onClick={() => navigate('/login')} className="w-full">
                        Sign In to Book
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      {selectedSlot ? (
                        <div className="text-sm text-gray-600">
                          Selected: <span className="font-semibold text-gray-900">{fmt12(selectedSlot)}</span> on{' '}
                          <span className="font-semibold text-gray-900">{selectedDate}</span>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400">Select a time slot to continue</p>
                      )}
                      <Button
                        disabled={!selectedSlot}
                        isLoading={bookMutation.isPending}
                        onClick={() => bookMutation.mutate()}
                      >
                        Confirm Booking
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
