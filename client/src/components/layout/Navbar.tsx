import { Link, useNavigate } from 'react-router-dom';
import { Stethoscope, LogOut, Calendar, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-blue-600 text-xl">
            <Stethoscope size={24} />
            <span>DocBook</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/doctors" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
              Find Doctors
            </Link>
            {user ? (
              <>
                {user.role === 'admin' ? (
                  <Link
                    to="/admin/dashboard"
                    className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    <LayoutDashboard size={16} />
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/appointments"
                    className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    <Calendar size={16} />
                    My Appointments
                  </Link>
                )}
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                  <span className="text-sm text-gray-500">
                    Hi, <span className="font-medium text-gray-800">{user.name.split(' ')[0]}</span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600 transition-colors"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </div>
            )}
          </div>

          <button className="md:hidden p-2 text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 flex flex-col gap-3">
            <Link to="/doctors" className="text-sm font-medium text-gray-700 py-2" onClick={() => setMenuOpen(false)}>
              Find Doctors
            </Link>
            {user ? (
              <>
                {user.role === 'admin' ? (
                  <Link to="/admin/dashboard" className="text-sm font-medium text-gray-700 py-2" onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </Link>
                ) : (
                  <Link to="/appointments" className="text-sm font-medium text-gray-700 py-2" onClick={() => setMenuOpen(false)}>
                    My Appointments
                  </Link>
                )}
                <button onClick={handleLogout} className="text-sm text-red-600 text-left py-2">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-700 py-2" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="text-sm font-medium text-blue-600 py-2" onClick={() => setMenuOpen(false)}>Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
