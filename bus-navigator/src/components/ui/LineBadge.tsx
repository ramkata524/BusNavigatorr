import { cn } from '@/lib/cn';
import type { Line } from '@/types';

interface LineBadgeProps {
  line: Pick<Line, 'number' | 'color' | 'type'>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: 'h-7 min-w-7 px-1.5 text-[11px] rounded-lg',
  md: 'h-9 min-w-9 px-2 text-[13px] rounded-xl',
  lg: 'h-12 min-w-12 px-2.5 text-base rounded-2xl',
};

export function LineBadge({ line, size = 'md', className }: LineBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-bold leading-none text-white shadow-sm',
        SIZES[size],
        className,
      )}
      style={{ backgroundColor: line.color }}
      aria-label={`Линия ${line.number}`}
    >
      {line.number}
    </span>
  );
}
