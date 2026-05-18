import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

function maskPhone(phone: string): string {
  if (phone.length <= 4) return '•'.repeat(phone.length);
  return '•'.repeat(phone.length - 4) + phone.slice(-4);
}

interface PhoneDisplayProps {
  phone: string;
  className?: string;
}

export function PhoneDisplay({ phone, className }: PhoneDisplayProps) {
  const [visible, setVisible] = useState(false);

  return (
    <span className={`inline-flex items-center gap-1.5 ${className ?? ''}`}>
      <span className="font-mono tracking-wider">{visible ? phone : maskPhone(phone)}</span>
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="text-gray-400 hover:text-gray-600 transition-colors shrink-0"
        title={visible ? 'Hide number' : 'Show number'}
      >
        {visible ? <EyeOff size={13} /> : <Eye size={13} />}
      </button>
    </span>
  );
}
