import { Link } from 'react-router-dom';
import { Clock, BadgeCheck } from 'lucide-react';
import type { Doctor } from '../types';
import { Badge } from './ui/Badge';
import { doctorPhotoUrl } from '../api/files';

interface DoctorCardProps {
  doctor: Doctor;
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
      <div className="bg-linear-to-br from-blue-50 to-indigo-50 p-6 flex items-center gap-4">
        <div className="relative">
          <img
            src={doctorPhotoUrl(doctor)}
            alt={doctor.name}
            className="w-16 h-16 rounded-full object-cover ring-2 ring-white shadow"
          />
          <BadgeCheck size={16} className="absolute -bottom-0.5 -right-0.5 text-blue-600 bg-white rounded-full" />
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{doctor.name}</h3>
          <Badge variant="blue" className="mt-1">{doctor.specialization}</Badge>
        </div>
      </div>
      <div className="p-5">
        <p className="text-sm text-gray-500 line-clamp-2 mb-4">
          {doctor.bio ?? 'Experienced medical professional dedicated to patient care.'}
        </p>
        <div className="flex items-center justify-between text-sm mb-4">
          <span className="flex items-center gap-1.5 text-gray-600">
            <Clock size={14} className="text-gray-400" />
            {doctor.experienceYears} yrs exp.
          </span>
          <span className="font-semibold text-gray-900">₹{doctor.consultationFee}</span>
        </div>
        <Link
          to={`/doctors/${doctor.id}`}
          className="block w-full text-center bg-blue-600 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Book Appointment
        </Link>
      </div>
    </div>
  );
}
