import { useEffect } from 'react';

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | DocBook` : 'DocBook — Book Doctor Appointments';
  }, [title]);
}
