import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownUp,
  ArrowRight,
  Bus,
  Check,
  ChevronDown,
  Clock,
  Heart,
  MapPin,
  Route,
  Search,
  Ticket,
  TriangleAlert,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CITIES, getCity } from '@/data/cities';
import { getLine } from '@/data/lines';
import { getStop, stopsOfCity } from '@/data/stops';
import { planTrip } from '@/lib/planner';
import { formatMinutes, formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Card, SectionHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LineBadge } from '@/components/ui/LineBadge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';

export function PlannerPage() {
  const { cityId, setCityId, addRouteFavorite, favorites, showToast } = useApp();
  const city = getCity(cityId);
  const stops = useMemo(() => stopsOfCity(cityId), [cityId]);

  const [fromStopId, setFromStopId] = useState('');
  const [toStopId, setToStopId] = useState('');
  const [results, setResults] = useState<ReturnType<typeof planTrip> | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    setFromStopId('');
    setToStopId('');
    setResults(null);
    setSearched(false);
  }, [cityId]);

  const canSearch = Boolean(fromStopId && toStopId && fromStopId !== toStopId);

  const handleSearch = () => {
    if (!canSearch) return;
    setResults(planTrip(cityId, fromStopId, toStopId));
    setSearched(true);
  };

  const handleSwap = () => {
    setFromStopId(toStopId);
    setToStopId(fromStopId);
    setResults(null);
    setSearched(false);
  };

  const isSaved = favorites.routes.some(
    (route) => route.cityId === cityId && route.fromStopId === fromStopId && route.toStopId === toStopId,
  );

  return (
    <div className="px-4 pb-6 pt-4">
      <header className="mb-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Планирай пътуване</h1>
        <p className="mt-0.5 text-[13px] text-muted">
          Намерете най-бързия маршрут с демонстрационни данни
        </p>
      </header>

      <Card className="mb-4">
        {/* Град */}
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted">
          Град
        </label>
        <div className="relative mb-3">
          <select
            value={cityId}
            onChange={(event) => setCityId(event.target.value as typeof cityId)}
            className="h-11 w-full appearance-none rounded-xl border border-line bg-surface2 px-3 pr-9 text-sm font-medium text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/15"
          >
            {CITIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
          />
        </div>

        {/* От / До */}
        <div className="relative space-y-2">
          <StopSelect
            label="От спирка"
            value={fromStopId}
            onChange={(value) => {
              setFromStopId(value);
              setResults(null);
              setSearched(false);
            }}
            stops={stops}
            excludeId={toStopId}
            accent="from"
          />

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Размени начална и крайна спирка"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-muted shadow-sm transition-colors hover:text-brand"
            >
              <ArrowDownUp size={14} />
            </button>
          </div>

          <StopSelect
            label="До спирка"
            value={toStopId}
            onChange={(value) => {
              setToStopId(value);
              setResults(null);
              setSearched(false);
            }}
            stops={stops}
            excludeId={fromStopId}
            accent="to"
          />
        </div>

        <Button
          fullWidth
          size="lg"
          className="mt-4"
          disabled={!canSearch}
          onClick={handleSearch}
          icon={<Search size={17} />}
        >
          Търси маршрут
        </Button>

        {fromStopId && fromStopId === toStopId && (
          <p className="mt-2 text-center text-[11px] text-rose-500">
            Началната и крайната спирка трябва да са различни.
          </p>
        )}
      </Card>

      {searched && results && (
        <section>
          <SectionHeader
            title={results.length > 0 ? `${results.length} възможни маршрута` : 'Няма маршрут'}
            subtitle={`${getStop(fromStopId)?.name} → ${getStop(toStopId)?.name}`}
            action={
              results.length > 0 ? (
                <button
                  type="button"
                  disabled={isSaved}
                  onClick={() => {
                    addRouteFavorite({
                      cityId,
                      fromStopId,
                      toStopId,
                      label: `${getStop(fromStopId)?.name} → ${getStop(toStopId)?.name}`,
                    });
                    showToast(isSaved ? 'Маршрутът вече е в любими' : 'Маршрутът е запазен в любими');
                  }}
                  className={cn(
                    'flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors',
                    isSaved
                      ? 'text-rose-500'
                      : 'text-brand hover:bg-brand-soft',
                  )}
                >
                  <Heart size={12} fill={isSaved ? 'currentColor' : 'none'} />
                  {isSaved ? 'Запазен' : 'Запази'}
                </button>
              ) : undefined
            }
          />

          {results.length === 0 ? (
            <EmptyState
              icon={<Route size={22} />}
              title="Не е намерен маршрут"
              description={`Няма демонстрационна връзка между тези спирки в ${city.name}. Опитайте с други спирки или град.`}
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setFromStopId('');
                    setToStopId('');
                    setSearched(false);
                  }}
                >
                  Ново търсене
                </Button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {results.map((itinerary, index) => (
                <ItineraryCard key={itinerary.id} itinerary={itinerary} best={index === 0} />
              ))}
            </div>
          )}
        </section>
      )}

      {!searched && (
        <section className="mt-2">
          <SectionHeader title="Как работи" subtitle="Демонстрационна логика" />
          <Card className="!p-0 overflow-hidden">
            <ol className="divide-y divide-line">
              {[
                {
                  icon: <MapPin size={14} />,
                  title: 'Изберете спирки',
                  text: 'Начална и крайна спирка в избрания град.',
                },
                {
                  icon: <Bus size={14} />,
                  title: 'Намираме линии',
                  text: 'Търсим директен маршрут, а при нужда — с прекачване.',
                },
                {
                  icon: <Clock size={14} />,
                  title: 'Изчисляваме времето',
                  text: 'Приблизително време на база разстояние и престой.',
                },
              ].map((step, index) => (
                <li key={step.title} className="flex items-start gap-3 px-3.5 py-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    {step.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-ink">
                      {index + 1}. {step.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-surface2 px-3 py-2.5 text-[10px] leading-relaxed text-muted">
            <TriangleAlert size={12} className="mt-0.5 shrink-0" />
            Времената са приблизителни и се базират на демонстрационни данни, а не на официално
            разписание.
          </p>
        </section>
      )}
    </div>
  );
}

function StopSelect({
  label,
  value,
  onChange,
  stops,
  excludeId,
  accent,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  stops: ReturnType<typeof stopsOfCity>;
  excludeId: string;
  accent: 'from' | 'to';
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted">
        {label}
      </label>
      <div className="relative">
        <span
          className={cn(
            'pointer-events-none absolute left-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2',
            accent === 'from' ? 'border-brand bg-brand' : 'border-rose-500 bg-rose-500',
          )}
        />
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none rounded-xl border border-line bg-surface2 pl-8 pr-9 text-sm font-medium text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/15"
        >
          <option value="">Изберете спирка…</option>
          {stops
            .filter((stop) => stop.id !== excludeId)
            .map((stop) => (
              <option key={stop.id} value={stop.id}>
                {stop.name}
              </option>
            ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
        />
      </div>
    </div>
  );
}

function ItineraryCard({
  itinerary,
  best,
}: {
  itinerary: ReturnType<typeof planTrip>[number];
  best: boolean;
}) {
  const [expanded, setExpanded] = useState(best);

  return (
    <Card className={cn('!p-0 overflow-hidden', best && 'ring-1 ring-brand/30')}>
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        className="w-full p-3.5 text-left"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {best && <Badge tone="brand">Най-бърз</Badge>}
            <Badge tone={itinerary.transfers === 0 ? 'success' : 'neutral'}>
              {itinerary.transfers === 0
                ? 'Директно'
                : `${itinerary.transfers} прекачване${itinerary.transfers > 1 ? 'та' : ''}`}
            </Badge>
          </div>
          <ChevronDown
            size={16}
            className={cn('shrink-0 text-muted transition-transform', expanded && 'rotate-180')}
          />
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          {itinerary.legs.map((leg, index) => {
            const line = getLine(leg.lineId);
            if (!line) return null;
            return (
              <div key={`${leg.lineId}-${index}`} className="flex items-center gap-2">
                {index > 0 && <ArrowRight size={12} className="text-muted" />}
                <LineBadge line={line} size="md" />
              </div>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center gap-3 text-[11px] text-muted">
          <span className="flex items-center gap-1 font-semibold text-ink">
            <Clock size={12} />
            {formatMinutes(itinerary.totalMinutes)}
          </span>
          <span>{itinerary.stopCount} спирки</span>
          <span className="flex items-center gap-1">
            <Ticket size={11} />
            {formatPrice(
              itinerary.legs.reduce((sum, leg) => sum + (getLine(leg.lineId)?.fare ?? 0), 0),
            )}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-line bg-surface2/50 px-3.5 py-3">
          <ol className="space-y-0">
            {itinerary.legs.map((leg, legIndex) => {
              const line = getLine(leg.lineId);
              if (!line) return null;

              return (
                <li key={`${leg.lineId}-${legIndex}`}>
                  {legIndex > 0 && (
                    <div className="my-2 flex items-center gap-2 rounded-lg bg-amber-50 px-2.5 py-1.5 dark:bg-amber-500/10">
                      <ArrowDownUp size={12} className="shrink-0 text-amber-600 dark:text-amber-400" />
                      <p className="text-[10px] font-medium text-amber-700 dark:text-amber-300">
                        Прекачване на {getStop(leg.fromStopId)?.name}
                      </p>
                    </div>
                  )}

                  <div className="flex items-start gap-2.5">
                    <LineBadge line={line} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-ink">
                        Линия {line.number} · {formatMinutes(leg.minutes)}
                      </p>

                      <div className="mt-1.5 space-y-1">
                        {leg.stopIds.map((stopId, stopIndex) => {
                          const stop = getStop(stopId);
                          if (!stop) return null;
                          const isFirst = stopIndex === 0;
                          const isLast = stopIndex === leg.stopIds.length - 1;

                          return (
                            <div key={stopId} className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'h-1.5 w-1.5 shrink-0 rounded-full',
                                  isFirst || isLast ? 'bg-brand' : 'bg-line',
                                )}
                              />
                              <Link
                                to={`/stops/${stop.id}`}
                                className={cn(
                                  'truncate text-[11px] hover:text-brand',
                                  isFirst || isLast
                                    ? 'font-semibold text-ink'
                                    : 'text-muted',
                                )}
                              >
                                {stop.name}
                              </Link>
                              {isFirst && (
                                <Check size={10} className="shrink-0 text-emerald-500" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </Card>
  );
}
