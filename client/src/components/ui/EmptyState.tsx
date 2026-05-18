import type { ElementType, ReactNode } from 'react';

interface EmptyStateProps {
  icon: ElementType;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={`text-center py-20 bg-white rounded-2xl border border-gray-100 ${className ?? ''}`}>
      <Icon size={40} className="text-gray-200 mx-auto mb-3" />
      <h3 className="font-semibold text-gray-700 mb-1">{title}</h3>
      {description && <p className="text-gray-400 text-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}
