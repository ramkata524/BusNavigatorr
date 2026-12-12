import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function Toast() {
  const { toast } = useApp();

  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
      <div className="flex max-w-sm animate-slide-up items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-float dark:bg-slate-100 dark:text-slate-900">
        <CheckCircle2 size={16} className="shrink-0 text-emerald-400 dark:text-emerald-600" />
        <span>{toast}</span>
      </div>
    </div>
  );
}

export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.getElementById('app-scroll')?.scrollTo({ top: 0 });
  }, [pathname]);

  return null;
}
