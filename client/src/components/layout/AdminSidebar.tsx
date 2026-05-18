import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserRound,
  ClipboardList,
  Stethoscope,
  LogOut,
  X,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { clsx } from 'clsx';

const links = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/doctors', icon: UserRound, label: 'Doctors' },
  { to: '/admin/patients', icon: Users, label: 'Patients' },
  { to: '/admin/appointments', icon: ClipboardList, label: 'Appointments' },
];

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

function SidebarContent({ showClose, onClose, onLogout, userName }: {
  showClose?: boolean;
  onClose?: () => void;
  onLogout: () => void;
  userName?: string;
}) {
  return (
    <>
      <div className="flex items-center justify-between px-6 py-5 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <Stethoscope size={22} className="text-blue-400" />
          <span className="font-bold text-lg">DocBook Admin</span>
        </div>
        {showClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1 -mr-1"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {userName && (
        <div className="px-6 py-3 border-b border-gray-700/50">
          <p className="text-xs text-gray-400">Signed in as</p>
          <p className="text-sm font-semibold text-white truncate">{userName}</p>
        </div>
      )}

      <nav className="flex-1 py-4 px-3 flex flex-col gap-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white',
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-gray-700">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </>
  );
}

export function AdminSidebar({ isOpen = false, onClose }: AdminSidebarProps) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <>
      {/* Desktop: always-visible static sidebar */}
      <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-gray-900 text-white shrink-0">
        <SidebarContent userName={user?.name} onLogout={handleLogout} />
      </aside>

      {/* Mobile: overlay drawer */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside className="relative flex flex-col w-72 max-w-[85vw] h-full bg-gray-900 text-white shadow-2xl">
            <SidebarContent
              showClose
              onClose={onClose}
              userName={user?.name}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}
    </>
  );
}
