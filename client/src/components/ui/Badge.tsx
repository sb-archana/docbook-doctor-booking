import { clsx } from 'clsx';
import type { AppointmentStatus } from '../../types';

interface BadgeProps {
  children: string;
  variant?: 'blue' | 'green' | 'red' | 'yellow' | 'gray' | 'purple';
  className?: string;
}

const variants = {
  blue: 'bg-blue-100 text-blue-700',
  green: 'bg-emerald-100 text-emerald-700',
  red: 'bg-red-100 text-red-700',
  yellow: 'bg-amber-100 text-amber-700',
  gray: 'bg-gray-100 text-gray-700',
  purple: 'bg-purple-100 text-purple-700',
};

export function Badge({ children, variant = 'gray', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

const statusVariants: Record<AppointmentStatus, BadgeProps['variant']> = {
  pending: 'yellow',
  confirmed: 'blue',
  cancelled: 'red',
  completed: 'green',
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <Badge variant={statusVariants[status]}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}
