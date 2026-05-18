import { clsx } from 'clsx';
import type { TimeSlot } from '../types';
import { Spinner } from './ui/Spinner';
import { fmt12 } from '../utils/time';

interface SlotPickerProps {
  slots: TimeSlot[];
  selectedSlot: string | null;
  onSelect: (startTime: string) => void;
  isLoading?: boolean;
}

export function SlotPicker({ slots, selectedSlot, onSelect, isLoading }: SlotPickerProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Spinner />
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        <p className="text-sm">No slots available for this date.</p>
        <p className="text-xs mt-1">Please select another date.</p>
      </div>
    );
  }

  const available = slots.filter((s) => s.isAvailable);
  const booked = slots.filter((s) => !s.isAvailable);

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
        {available.length} of {slots.length} slots available
      </p>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {slots.map((slot) => (
          <button
            key={slot.startTime}
            disabled={!slot.isAvailable}
            onClick={() => slot.isAvailable && onSelect(slot.startTime)}
            className={clsx(
              'px-2 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 border',
              slot.isAvailable
                ? selectedSlot === slot.startTime
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md scale-105'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-400'
                : 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed line-through',
            )}
          >
            {fmt12(slot.startTime)}
          </button>
        ))}
      </div>
      {booked.length > 0 && (
        <p className="text-xs text-gray-400">{booked.length} slot(s) already booked</p>
      )}
    </div>
  );
}
