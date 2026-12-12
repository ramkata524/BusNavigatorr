import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bus, Clock, Heart, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CITIES, getCity } from '@/data/cities';
import { linesOfCity } from '@/data/lines';
import { getStop } from '@/data/stops';
import { cn } from '@/lib/cn';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LineBadge } from '@/components/ui/LineBadge';
import { EmptyState } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';

type SortMode = 'number' | 'duration' | 'stops';

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'number', label: 'По номер' },
  { value: 'duration', label: 'По времетраене' },
  { value: 'stops', label: 'По спирки' },
];

export function LinesPage() {
  const { cityId, setCityId, favorites, isLineFavorite, toggleLineFavorite, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('number');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const city = getCity(cityId);

  const lines = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const filtered = linesOfCity(cityId).filter((line) => {
      if (onlyFavorites && !favorites.lines.includes(line.id)) return false;
      if (!normalized) return true;
      return (
        line.number.toLowerCase().includes(normalized) ||
        line.name.toLowerCase().includes(normalized) ||
        line.stopIds.some((id) => getStop(id)?.name.toLowerCase().includes(normalized))
      );
    });

    return filtered.sort((a, b) => {
      if (sort === 'duration') return a.durationMinutes - b.durationMinutes;
      if (sort === 'stops') return b.stopIds.length - a.stopIds.length;
      return a.number.localeCompare(b.number, 'bg', { numeric: true });
    });
  }, [cityId, query, sort, onlyFavorites, favorites.lines]);

  return (
    <div className="px-4 pb-6 pt-4">
      <header className="mb-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Автобусни линии</h1>
        <p className="mt-0.5 text-[13px] text-muted">
          {linesOfCity(cityId).length} линии в {city.name}
        </p>
      </header>

      {/* Филтър по град */}
      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
        {CITIES.map((item) => {
          const active = item.id === cityId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCityId(item.id)}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors',
                active
                  ? 'border-brand bg-brand text-white'
                  : 'border-line bg-surface text-muted hover:text-ink',
              )}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      {/* Търсене */}
      <div className="mb-3 flex h-11 items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 focus-within:border-brand/50 focus-within:ring-2 focus-within:ring-brand/15">
        <Search size={17} className="shrink-0 text-muted" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Номер на линия или спирка…"
          aria-label="Търсене по номер на линия"
          className="h-full w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="text-[11px] font-semibold text-brand"
          >
            Изчисти
          </button>
        )}
      </div>

      {/* Сортиране и любими */}
      <div className="mb-4 flex items-center gap-2">
        <div className="flex flex-1 items-center gap-1 overflow-x-auto no-scrollbar">
          <SlidersHorizontal size={13} className="mr-0.5 shrink-0 text-muted" />
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setSort(option.value)}
              className={cn(
                'shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors',
                sort === option.value
                  ? 'bg-brand-soft text-brand-ink dark:text-brand'
                  : 'text-muted hover:text-ink',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOnlyFavorites((value) => !value)}
          aria-pressed={onlyFavorites}
          className={cn(
            'flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors',
            onlyFavorites
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
              : 'text-muted hover:text-ink',
          )}
        >
          <Heart size={12} fill={onlyFavorites ? 'currentColor' : 'none'} />
          Любими
        </button>
      </div>

      {lines.length === 0 ? (
        <EmptyState
          icon={<Bus size={22} />}
          title="Няма намерени линии"
          description={
            onlyFavorites
              ? 'Все още не сте добавили линии в любими. Докоснете сърцето до линия, за да я запазите.'
              : 'Опитайте с друг номер или изберете различен град.'
          }
          action={
            onlyFavorites ? (
              <Button size="sm" variant="secondary" onClick={() => setOnlyFavorites(false)}>
                Покажи всички линии
              </Button>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setQuery('')}>
                Изчисти търсенето
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-2.5">
          {lines.map((line) => {
            const first = getStop(line.stopIds[0]);
            const last = getStop(line.stopIds[line.stopIds.length - 1]);
            const favorite = isLineFavorite(line.id);

            return (
              <Card key={line.id} className="!p-0" interactive>
                <div className="flex items-start gap-3 p-3.5">
                  <Link to={`/lines/${line.id}`} className="flex min-w-0 flex-1 items-start gap-3">
                    <LineBadge line={line} size="lg" />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[14px] font-bold text-ink">
                          Линия {line.number}
                        </p>
                        {line.accessible && (
                          <Badge tone="success" className="!px-1.5 !py-0.5 !text-[9px]">
                            Достъпна
                          </Badge>
                        )}
                      </div>

                      <p className="mt-0.5 truncate text-[12px] text-muted">{line.name}</p>

                      <div className="mt-2 flex items-center gap-1 text-[11px] text-muted">
                        <MapPin size={11} className="shrink-0" />
                        <span className="truncate">{first?.name}</span>
                        <ArrowRight size={10} className="shrink-0" />
                        <span className="truncate">{last?.name}</span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                        <span className="flex items-center gap-1">
                          <Clock size={11} />
                          {line.durationMinutes} мин.
                        </span>
                        <span>{line.stopIds.length} спирки</span>
                        <span>на всеки {line.intervalMinutes} мин.</span>
                      </div>
                    </div>
                  </Link>

                  <button
                    type="button"
                    aria-label={
                      favorite
                        ? `Премахни линия ${line.number} от любими`
                        : `Добави линия ${line.number} в любими`
                    }
                    aria-pressed={favorite}
                    onClick={() => {
                      toggleLineFavorite(line.id);
                      showToast(
                        favorite
                          ? `Линия ${line.number} е премахната от любими`
                          : `Линия ${line.number} е добавена в любими`,
                      );
                    }}
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors',
                      favorite
                        ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/15'
                        : 'text-muted hover:bg-surface2 hover:text-ink',
                    )}
                  >
                    <Heart size={16} fill={favorite ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
