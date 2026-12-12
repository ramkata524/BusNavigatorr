import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bus,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  MapPinned,
  Route,
  Search,
  Settings2,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getCity } from '@/data/cities';
import { linesOfCity, LINE_MAP } from '@/data/lines';
import { stopsOfCity } from '@/data/stops';
import { ALERT_CATEGORY_LABEL, ALERT_STATUS_LABEL } from '@/data/alerts';
import { greeting, relativeTime } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Card, SectionHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LineBadge } from '@/components/ui/LineBadge';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { useBusSimulation } from '@/hooks/useBusSimulation';

export function HomePage() {
  const navigate = useNavigate();
  const { cityId, favorites, alerts, toggleLineFavorite, showToast } = useApp();
  const city = getCity(cityId);
  const [query, setQuery] = useState('');

  const cityLines = useMemo(() => linesOfCity(cityId), [cityId]);
  const cityStops = useMemo(() => stopsOfCity(cityId), [cityId]);
  const buses = useBusSimulation(cityId);

  const favoriteLines = useMemo(
    () => favorites.lines.map((id) => LINE_MAP[id]).filter((line) => line?.cityId === cityId),
    [favorites.lines, cityId],
  );

  const cityAlerts = useMemo(
    () =>
      alerts
        .filter((alert) => alert.cityId === cityId && alert.status !== 'resolved')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3),
    [alerts, cityId],
  );

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return { lines: [], stops: [] };

    return {
      lines: cityLines
        .filter(
          (line) =>
            line.number.toLowerCase().includes(normalized) ||
            line.name.toLowerCase().includes(normalized),
        )
        .slice(0, 3),
      stops: cityStops
        .filter((stop) => stop.name.toLowerCase().includes(normalized))
        .slice(0, 3),
    };
  }, [query, cityLines, cityStops]);

  const hasSuggestions = suggestions.lines.length > 0 || suggestions.stops.length > 0;

  return (
    <div className="px-4 pb-6 pt-4">
      {/* Поздравление */}
      <section className="mb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <Logo size="sm" />
              <span className="whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
                Бус Навигатор
              </span>
            </div>
            <h1 className="text-[21px] font-extrabold leading-tight tracking-tight text-ink sm:text-[22px]">
              {greeting()}, пътнико!
            </h1>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">
              Къде отиваме днес в {city.name}?
            </p>
          </div>

          <Link
            to="/settings"
            aria-label="Настройки"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted transition-colors hover:text-ink"
          >
            <Settings2 size={18} />
          </Link>
        </div>
      </section>

      {/* Търсене */}
      <section className="mb-5">
        <div className="relative">
          <div className="flex h-12 items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 shadow-card focus-within:border-brand/50 focus-within:ring-2 focus-within:ring-brand/15">
            <Search size={18} className="shrink-0 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Търсене на линия или спирка…"
              aria-label="Търсене на линия или спирка"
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

          {query && (
            <div className="absolute inset-x-0 top-full z-20 mt-1.5 animate-pop-in overflow-hidden rounded-2xl border border-line bg-surface shadow-float">
              {!hasSuggestions && (
                <p className="px-4 py-4 text-center text-xs text-muted">
                  Няма намерени резултати в {city.name}.
                </p>
              )}

              {suggestions.lines.map((line) => (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => navigate(`/lines/${line.id}`)}
                  className="flex w-full items-center gap-3 border-b border-line px-3 py-2.5 text-left last:border-0 hover:bg-surface2"
                >
                  <LineBadge line={line} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">
                      Линия {line.number}
                    </span>
                    <span className="block truncate text-[11px] text-muted">{line.name}</span>
                  </span>
                  <ChevronRight size={15} className="shrink-0 text-muted" />
                </button>
              ))}

              {suggestions.stops.map((stop) => (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => navigate(`/stops/${stop.id}`)}
                  className="flex w-full items-center gap-3 border-b border-line px-3 py-2.5 text-left last:border-0 hover:bg-surface2"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    <MapPin size={14} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">
                      {stop.name}
                    </span>
                    <span className="block text-[11px] text-muted">Спирка · {stop.code}</span>
                  </span>
                  <ChevronRight size={15} className="shrink-0 text-muted" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Бързи действия */}
      <section className="mb-5 grid grid-cols-2 gap-2.5">
        <Link to="/map" className="group">
          <Card className="h-full bg-gradient-to-br from-brand to-sky-600 !border-transparent text-white transition-transform duration-150 group-active:scale-[0.98]">
            <div className="mb-6 flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                <MapPinned size={18} />
              </span>
              <ArrowRight
                size={16}
                className="text-white/70 transition-transform group-hover:translate-x-0.5"
              />
            </div>
            <p className="text-sm font-bold">Карта на живо</p>
            <p className="mt-0.5 text-[11px] text-white/80">
              {buses.length} автобуса в движение
            </p>
          </Card>
        </Link>

        <Link to="/planner" className="group">
          <Card className="h-full transition-transform duration-150 group-active:scale-[0.98]">
            <div className="mb-6 flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Route size={18} />
              </span>
              <ArrowRight
                size={16}
                className="text-muted transition-transform group-hover:translate-x-0.5"
              />
            </div>
            <p className="text-sm font-bold text-ink">Планирай пътуване</p>
            <p className="mt-0.5 text-[11px] text-muted">Маршрут с прекачвания</p>
          </Card>
        </Link>
      </section>

      {/* Любими линии */}
      <section className="mb-5">
        <SectionHeader
          title="Любими линии"
          subtitle={favoriteLines.length > 0 ? `${favoriteLines.length} запазени` : undefined}
          action={
            <Link
              to="/favorites"
              className="flex items-center gap-0.5 text-[11px] font-semibold text-brand"
            >
              Всички <ChevronRight size={13} />
            </Link>
          }
        />

        {favoriteLines.length === 0 ? (
          <Card className="flex items-center gap-3 border-dashed">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Heart size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-ink">Все още няма любими линии</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                Докоснете сърцето до линия, за да я намерите бързо тук.
              </p>
            </div>
            <Link to="/lines">
              <Button size="sm" variant="secondary">
                Линии
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 no-scrollbar">
            {favoriteLines.map((line) => (
              <Link key={line.id} to={`/lines/${line.id}`} className="shrink-0">
                <Card className="w-[168px] !p-3 transition-transform active:scale-[0.98]">
                  <div className="mb-2.5 flex items-start justify-between">
                    <LineBadge line={line} size="md" />
                    <button
                      type="button"
                      aria-label={`Премахни линия ${line.number} от любими`}
                      onClick={(event) => {
                        event.preventDefault();
                        toggleLineFavorite(line.id);
                        showToast(`Линия ${line.number} е премахната от любими`);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-rose-500 transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    >
                      <Heart size={14} fill="currentColor" />
                    </button>
                  </div>
                  <p className="truncate text-[13px] font-semibold text-ink">{line.name}</p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-muted">
                    <Clock size={11} />
                    на всеки {line.intervalMinutes} мин.
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Известия */}
      <section className="mb-5">
        <SectionHeader
          title="Последни известия"
          subtitle={`${cityAlerts.length} активни в ${city.name}`}
          action={
            <Link
              to="/alerts"
              className="flex items-center gap-0.5 text-[11px] font-semibold text-brand"
            >
              Всички <ChevronRight size={13} />
            </Link>
          }
        />

        {cityAlerts.length === 0 ? (
          <Card className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-ink">Няма активни проблеми</p>
              <p className="mt-0.5 text-[11px] text-muted">
                Движението в града е нормално според демонстрационните данни.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-2">
            {cityAlerts.map((alert) => {
              const line = alert.lineId ? LINE_MAP[alert.lineId] : undefined;
              return (
                <Link key={alert.id} to="/alerts" className="block">
                  <Card className="!p-3 transition-transform active:scale-[0.99]">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                          alert.status === 'confirmed'
                            ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-500/15 dark:text-slate-400',
                        )}
                      >
                        <TriangleAlert size={15} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-ink">
                            {alert.title}
                          </p>
                          {line && <LineBadge line={line} size="sm" />}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <Badge
                            tone={alert.status === 'confirmed' ? 'warning' : 'neutral'}
                            dot
                          >
                            {ALERT_STATUS_LABEL[alert.status]}
                          </Badge>
                          <span className="text-[10px] text-muted">
                            {ALERT_CATEGORY_LABEL[alert.category]} ·{' '}
                            {relativeTime(alert.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Статистика */}
      <section>
        <SectionHeader title={`${city.name} в цифри`} subtitle="Демонстрационни данни" />
        <div className="grid grid-cols-3 gap-2.5">
          <Card className="!p-3 text-center">
            <Bus size={16} className="mx-auto mb-1.5 text-brand" />
            <p className="text-lg font-extrabold leading-none text-ink">{cityLines.length}</p>
            <p className="mt-1 text-[10px] font-medium text-muted">линии</p>
          </Card>
          <Card className="!p-3 text-center">
            <MapPin size={16} className="mx-auto mb-1.5 text-brand" />
            <p className="text-lg font-extrabold leading-none text-ink">{cityStops.length}</p>
            <p className="mt-1 text-[10px] font-medium text-muted">спирки</p>
          </Card>
          <Card className="!p-3 text-center">
            <Bus size={16} className="mx-auto mb-1.5 text-brand" />
            <p className="text-lg font-extrabold leading-none text-ink">{buses.length}</p>
            <p className="mt-1 text-[10px] font-medium text-muted">в движение</p>
          </Card>
        </div>
      </section>

      <p className="mt-5 text-center text-[10px] leading-relaxed text-muted">
        Демонстрационен прототип · Позициите на автобусите са симулирани
      </p>
    </div>
  );
}
