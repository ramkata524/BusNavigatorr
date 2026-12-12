import { Bus } from 'lucide-react';
import { cn } from '@/lib/cn';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: { box: 'h-8 w-8 rounded-xl', icon: 16 },
  md: { box: 'h-10 w-10 rounded-2xl', icon: 20 },
  lg: { box: 'h-14 w-14 rounded-3xl', icon: 28 },
};

export function Logo({ size = 'md', className }: LogoProps) {
  const config = SIZES[size];

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center bg-gradient-to-br from-brand to-sky-500 text-white shadow-sm',
        config.box,
        className,
      )}
      aria-hidden="true"
    >
      <Bus size={config.icon} strokeWidth={2.2} />
    </div>
  );
}

export function LogoWordmark({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo size={compact ? 'sm' : 'md'} />
      <div className="leading-tight">
        <div
          className={cn(
            'whitespace-nowrap font-extrabold tracking-tight text-ink',
            compact ? 'text-[15px]' : 'text-[17px]',
          )}
        >
          Бус Навигатор
        </div>
        <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
          Градски транспорт
        </div>
      </div>
    </div>
  );
}
