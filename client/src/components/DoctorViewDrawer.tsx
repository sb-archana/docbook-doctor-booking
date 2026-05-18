import { X, Mail, Phone, Clock, BadgeCheck, CalendarDays, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Doctor } from '../types';
import { Badge } from './ui/Badge';
import { PhoneDisplay } from './ui/PhoneDisplay';
import { doctorPhotoUrl } from '../api/files';

interface DoctorViewDrawerProps {
  doctor: Doctor | null;
  onClose: () => void;
  variant?: 'panel' | 'sheet';
}

export function DoctorViewDrawer({ doctor, onClose, variant = 'panel' }: DoctorViewDrawerProps) {
  if (!doctor) return null;

  const inner = (
    <div className={`w-full bg-white flex flex-col ${
      variant === 'sheet'
        ? 'rounded-t-2xl max-h-[85vh] animate-in slide-in-from-bottom duration-200'
        : 'rounded-2xl border border-gray-100 shadow-sm animate-in slide-in-from-right duration-200'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Doctor Details</h2>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Profile hero */}
        <div className="bg-linear-to-br from-blue-50 to-indigo-100 px-5 py-6 flex flex-col items-center text-center">
          <div className="relative mb-3">
            <img
              src={doctorPhotoUrl(doctor)}
              alt={doctor.name}
              className="w-20 h-20 rounded-full object-cover ring-4 ring-white shadow-md"
            />
            {doctor.isActive && (
              <BadgeCheck
                size={20}
                className="absolute -bottom-1 -right-1 text-blue-600 bg-white rounded-full"
              />
            )}
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{doctor.name}</h3>
          <div className="mt-1.5">
            <Badge variant="blue">{doctor.specialization}</Badge>
          </div>
          <span className={`mt-2 text-xs font-medium ${doctor.isActive ? 'text-emerald-600' : 'text-red-500'}`}>
            {doctor.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 divide-x divide-gray-100 border-b border-gray-100">
          <div className="flex flex-col items-center py-4 gap-1">
            <div className="flex items-center gap-1.5 text-blue-600">
              <Clock size={15} />
              <span className="text-lg font-bold text-gray-900">{doctor.experienceYears}</span>
            </div>
            <span className="text-xs text-gray-500">Years Exp.</span>
          </div>
          <div className="flex flex-col items-center py-4 gap-1">
            <div className="flex items-center gap-1.5 text-emerald-600">
              <DollarSign size={15} />
              <span className="text-lg font-bold text-gray-900">₹{doctor.consultationFee}</span>
            </div>
            <span className="text-xs text-gray-500">Consult Fee</span>
          </div>
        </div>

        {/* Contact */}
        <div className="px-5 py-4 space-y-3 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Contact</p>
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <Mail size={15} className="text-gray-400 shrink-0" />
            <span className="truncate">{doctor.email}</span>
          </div>
          {doctor.phone && (
            <div className="flex items-center gap-3 text-sm text-gray-700">
              <Phone size={15} className="text-gray-400 shrink-0" />
              <PhoneDisplay phone={doctor.phone} />
            </div>
          )}
        </div>

        {/* Bio */}
        {doctor.bio && (
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Bio</p>
            <p className="text-sm text-gray-600 leading-relaxed">{doctor.bio}</p>
          </div>
        )}

        {/* Schedules link */}
        <div className="px-5 py-4">
          <Link
            to={`/admin/doctors/${doctor.id}/schedules`}
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 text-sm font-medium transition-colors"
          >
            <CalendarDays size={15} />
            Manage Schedules
          </Link>
        </div>
      </div>
    </div>
  );

  if (variant === 'sheet') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-end">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
        <div className="relative">{inner}</div>
      </div>
    );
  }

  return inner;
}
