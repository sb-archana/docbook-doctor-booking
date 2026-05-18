import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Stethoscope, Shield, Clock, Star, ArrowRight, CheckCircle, Calendar, UserRound, Search } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';

const SPECIALIZATIONS = [
  { name: 'Cardiologist', icon: '❤️', color: 'bg-red-50 text-red-600 border-red-100' },
  { name: 'Dermatologist', icon: '✨', color: 'bg-pink-50 text-pink-600 border-pink-100' },
  { name: 'Neurologist', icon: '🧠', color: 'bg-purple-50 text-purple-600 border-purple-100' },
  { name: 'Orthopedic', icon: '🦴', color: 'bg-orange-50 text-orange-600 border-orange-100' },
  { name: 'Pediatrician', icon: '👶', color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { name: 'Psychiatrist', icon: '🧘', color: 'bg-teal-50 text-teal-600 border-teal-100' },
  { name: 'General Physician', icon: '🩺', color: 'bg-green-50 text-green-600 border-green-100' },
  { name: 'Gynecologist', icon: '🌸', color: 'bg-rose-50 text-rose-600 border-rose-100' },
];

const STATS = [
  { label: 'Verified Doctors', value: '50+' },
  { label: 'Happy Patients', value: '10K+' },
  { label: 'Specializations', value: '20+' },
  { label: 'Cities', value: '15+' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Find a Doctor', desc: 'Search by specialization, name, or availability.', icon: UserRound },
  { step: '02', title: 'Book a Slot', desc: 'Pick a convenient date and time slot.', icon: Calendar },
  { step: '03', title: 'Get Consultation', desc: 'Visit the doctor and get expert care.', icon: Stethoscope },
];

export function Landing() {
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  usePageTitle('');

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    if (heroSearch.trim()) navigate(`/doctors?search=${encodeURIComponent(heroSearch.trim())}`);
    else navigate('/doctors');
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <CheckCircle size={14} className="text-green-300" />
              Trusted by 10,000+ patients
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Your Health,<br />
              <span className="text-blue-200">Our Priority</span>
            </h1>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed">
              Book appointments with top-rated doctors in seconds. Real-time availability, instant confirmation.
            </p>
            <form onSubmit={handleHeroSearch} className="flex max-w-xl gap-2 mb-6">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search by doctor name or specialization..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 bg-white text-blue-700 font-semibold px-5 py-3.5 rounded-xl hover:bg-blue-50 transition-colors shadow-lg"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 bg-white text-blue-700 font-semibold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-lg"
              >
                Browse All Doctors
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 border border-white/40 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map(({ label, value }) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-bold text-blue-600">{value}</div>
                <div className="text-sm text-gray-500 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specializations */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Browse by Specialization</h2>
            <p className="text-gray-500 mt-3 text-lg">Find the right specialist for your needs</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {SPECIALIZATIONS.map(({ name, icon, color }) => (
              <Link
                key={name}
                to={`/doctors?specialization=${encodeURIComponent(name)}`}
                className={`group flex flex-col items-center gap-3 p-5 rounded-2xl border-2 ${color} hover:shadow-md transition-all duration-200 hover:-translate-y-0.5`}
              >
                <span className="text-3xl">{icon}</span>
                <span className="text-sm font-semibold text-center">{name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
            <p className="text-gray-500 mt-3 text-lg">Book an appointment in 3 simple steps</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="relative text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 text-white mb-5 shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform">
                  <Icon size={28} />
                </div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 text-xs font-bold text-blue-300 bg-blue-50 rounded-full w-6 h-6 flex items-center justify-center">
                  {step}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">Why Choose DocBook?</h2>
              <div className="space-y-5">
                {[
                  { icon: Shield, title: 'Verified Doctors', desc: 'All doctors are verified and credentialed.' },
                  { icon: Clock, title: 'Real-Time Availability', desc: 'See live slot availability — no double bookings.' },
                  { icon: Star, title: 'Quality Care', desc: 'Rated and reviewed by thousands of patients.' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-4">
                    <div className="shrink-0 w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Icon size={20} className="text-blue-100" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-0.5">{title}</h4>
                      <p className="text-blue-100 text-sm">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-center">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-8 py-4 rounded-2xl text-lg hover:bg-blue-50 transition-colors shadow-xl"
              >
                Book Your First Appointment
                <ArrowRight size={20} />
              </Link>
              <p className="text-blue-200 text-sm mt-4">Free registration. No credit card required.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 text-center text-sm">
        <div className="flex items-center justify-center gap-2 text-white font-semibold mb-2">
          <Stethoscope size={18} className="text-blue-400" />
          DocBook
        </div>
        <p>© {new Date().getFullYear()} DocBook. All rights reserved.</p>
      </footer>
    </div>
  );
}
