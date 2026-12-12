import { NavLink } from 'react-router-dom';
import { Bus, Heart, Home, Map, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useApp } from '@/context/AppContext';

const ITEMS = [
  { to: '/', label: 'Начало', icon: Home, end: true },
  { to: '/lines', label: 'Линии', icon: Bus, end: false },
  { to: '/map', label: 'Карта', icon: Map, end: false },
  { to: '/alerts', label: 'Известия', icon: TriangleAlert, end: false },
  { to: '/favorites', label: 'Любими', icon: Heart, end: false },
];

export function BottomNav() {
  const { alerts, cityId } = useApp();
  const activeAlerts = alerts.filter(
    (alert) => alert.cityId === cityId && alert.status !== 'resolved',
  ).length;

  return (
    <nav
      className="safe-bottom shrink-0 border-t border-line bg-surface/95 backdrop-blur-xl"
      aria-label="Основна навигация"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-between px-1.5 pt-1.5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.to} className="flex-1">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'group relative flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 transition-colors duration-150',
                    isActive ? 'text-brand' : 'text-muted hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'relative flex h-8 w-12 items-center justify-center rounded-xl transition-colors duration-150',
                        isActive && 'bg-brand-soft',
                      )}
                    >
                      <Icon size={19} strokeWidth={isActive ? 2.4 : 2} />
                      {item.to === '/alerts' && activeAlerts > 0 && (
                        <span className="absolute right-2 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-surface">
                          {activeAlerts > 9 ? '9+' : activeAlerts}
                        </span>
                      )}
                    </span>
                    <span
                      className={cn(
                        'text-[10px] leading-none',
                        isActive ? 'font-bold' : 'font-medium',
                      )}
                    >
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
