import { clsx } from 'clsx';

interface ErrorAlertProps {
  message: string;
  className?: string;
}

export function ErrorAlert({ message, className }: ErrorAlertProps) {
  return (
    <div className={clsx('bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700', className)}>
      {message}
    </div>
  );
}
