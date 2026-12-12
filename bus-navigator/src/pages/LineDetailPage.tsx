import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpDown,
  CalendarDays,
  Clock,
  Heart,
  MapPin,
  Route,
  Ticket,
  TriangleAlert,
  Wallet,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getLine } from '@/data/lines';
import { getStop } from '@/data/stops';
import { getCity } from '@/data/cities';
import { ALERT_CATEGORY_LABEL, ALERT_STATUS_LABEL } from '@/data/alerts';
import { formatMinutes, formatPrice, relativeTime } from '@/lib/format';
import { scheduleForStop, upcomingDepartures, type DayType } from '@/lib/schedule';
import { getLinePath } from '@/lib/simulation';
import { cn } from '@/lib/cn';
import { Card, SectionHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LineBadge } from '@/components/ui/LineBadge';
import { Button } from '@/components/ui/Button';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { MapView } from '@/components/map/MapView';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function LineDetailPage() {
  const { lineId } = useParams<{ lineId: string }>();
  const navigate = useNavigate();
  const { alerts, isLineFavorite, toggleLineFavorite, showToast, isStopFavorite, toggleStopFavorite } =
    useApp();

  const line = lineId ? getLine(lineId) : undefined;
  const [dayType, setDayType] = useState<DayType>('weekday');
  const [scheduleStopId, setScheduleStopId] = useState<string | null>(null);

  const path = useMemo(() => (line ? getLinePath(line) : null), [line]);

  const lineAlerts = useMemo(
    () =>
      alerts
        .filter((alert) => alert.lineId === lineId && alert.status !== 'resolved')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [alerts, lineId],
  );

  if (!line) return <NotFoundPage />;

  const city = getCity(line.cityId);
  const favorite = isLineFavorite(line.id);
  const firstStop = getStop(line.stopIds[0]);
  const activeScheduleStop = scheduleStopId ?? line.stopIds[0];
  const schedule = scheduleForStop(line, activeScheduleStop, dayType);
  const nextDepartures = upcomingDepartures(line, line.stopIds[0], 3);

  const mapMarkers = line.stopIds
    .map((stopId, index) => {
      const stop = getStop(stopId);
      if (!stop) return null;
      const isTerminal = index === 0 || index === line.stopIds.length - 1;
      return {
        id: stop.id,
        position: stop.position,
        html: `<div class="stop-pin ${isTerminal ? 'stop-pin--active' : ''}"></div>`,
        className: '',
        zIndex: isTerminal ? 200 : 100,
        onClick: () => navigate(`/stops/${stop.id}`),
      };
    })
    .filter((marker): marker is NonNullable<typeof marker> => marker !== null);

  return (
    <div className="pb-6">
      {/* Заглавна част */}
      <div className="border-b border-line bg-surface px-4 pb-4 pt-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-3 flex items-center gap-1 text-[12px] font-semibold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={14} />
          Назад
        </button>

        <div className="flex items-start gap-3">
          <LineBadge line={line} size="lg" />

          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-extrabold leading-tight tracking-tight text-ink">
              Линия {line.number}
            </h1>
            <p className="mt-0.5 text-[13px] leading-snug text-muted">{line.name}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge tone="brand">{city.name}</Badge>
              <Badge tone="neutral">Автобус</Badge>
              {line.accessible && <Badge tone="success">Достъпна</Badge>}
            </div>
          </div>

          <button
            type="button"
            aria-label={favorite ? 'Премахни от любими' : 'Добави в любими'}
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
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors',
              favorite
                ? 'border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-500/30 dark:bg-rose-500/15'
                : 'border-line text-muted hover:text-ink',
            )}
          >
            <Heart size={18} fill={favorite ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Кратко резюме */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-surface2 px-2.5 py-2">
            <p className="flex items-center gap-1 text-[10px] font-medium text-muted">
              <Clock size={10} /> Времетраене
            </p>
            <p className="mt-0.5 text-[13px] font-bold text-ink">
              {formatMinutes(line.durationMinutes)}
            </p>
          </div>
          <div className="rounded-xl bg-surface2 px-2.5 py-2">
            <p className="flex items-center gap-1 text-[10px] font-medium text-muted">
              <Route size={10} /> Спирки
            </p>
            <p className="mt-0.5 text-[13px] font-bold text-ink">{line.stopIds.length}</p>
          </div>
          <div className="rounded-xl bg-surface2 px-2.5 py-2">
            <p className="flex items-center gap-1 text-[10px] font-medium text-muted">
              <Wallet size={10} /> Билет
            </p>
            <p className="mt-0.5 text-[13px] font-bold text-ink">{formatPrice(line.fare)}</p>
          </div>
        </div>
      </div>

      <div className="space-y-5 px-4 pt-4">
        {/* Активни известия за линията */}
        {lineAlerts.length > 0 && (
          <section>
            <SectionHeader title="Актуално за линията" />
            <div className="space-y-2">
              {lineAlerts.map((alert) => (
                <Card key={alert.id} className="!p-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                      <TriangleAlert size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold leading-snug text-ink">
                        {alert.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">
                        {alert.description}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge tone={alert.status === 'confirmed' ? 'warning' : 'neutral'} dot>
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
              ))}
            </div>
          </section>
        )}

        {/* Следващи тръгвания */}
        <section>
          <SectionHeader
            title="Следващи тръгвания"
            subtitle={`От ${firstStop?.name ?? 'начална спирка'}`}
          />
          <div className="grid grid-cols-3 gap-2">
            {nextDepartures.length === 0 ? (
              <Card className="col-span-3 !p-3 text-center text-[12px] text-muted">
                Днес няма повече курсове от тази спирка.
              </Card>
            ) : (
              nextDepartures.map((departure) => (
                <Card key={departure.time} className="!p-3 text-center">
                  <p className="text-base font-extrabold leading-none text-ink">
                    {departure.time}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-brand">
                    след {departure.inMinutes} мин.
                  </p>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Карта на маршрута */}
        <section>
          <SectionHeader title="Маршрут на картата" subtitle="Демонстрационна визуализация" />
          <Card className="!p-0 overflow-hidden">
            <div className="h-56">
              {path && (
                <MapView
                  center={firstStop?.position ?? city.center}
                  zoom={13}
                  markers={mapMarkers}
                  polylines={[
                    {
                      id: line.id,
                      points: path.measured.points,
                      color: line.color,
                      weight: 5,
                    },
                  ]}
                  fitPoints={line.stopIds
                    .map((id) => getStop(id)?.position)
                    .filter((p): p is NonNullable<typeof p> => Boolean(p))}
                />
              )}
            </div>
          </Card>
        </section>

        {/* Спирки по маршрута */}
        <section>
          <SectionHeader
            title="Спирки по маршрута"
            subtitle={`${line.stopIds.length} спирки · ${line.distanceKm.toFixed(1).replace('.', ',')} км`}
          />
          <Card className="!p-0 overflow-hidden">
            <ol className="divide-y divide-line">
              {line.stopIds.map((stopId, index) => {
                const stop = getStop(stopId);
                if (!stop) return null;

                const isFirst = index === 0;
                const isLast = index === line.stopIds.length - 1;
                const stopFavorite = isStopFavorite(stop.id);

                return (
                  <li key={stopId} className="flex items-center gap-3 px-3.5 py-2.5">
                    <div className="relative flex w-5 shrink-0 justify-center">
                      {!isFirst && (
                        <span className="absolute -top-2.5 h-2.5 w-0.5 bg-line" aria-hidden />
                      )}
                      {!isLast && (
                        <span className="absolute -bottom-2.5 h-2.5 w-0.5 bg-line" aria-hidden />
                      )}
                      <span
                        className={cn(
                          'relative z-10 flex h-3 w-3 items-center justify-center rounded-full border-2',
                          isFirst || isLast
                            ? 'border-brand bg-brand'
                            : 'border-brand/50 bg-surface',
                        )}
                      />
                    </div>

                    <Link to={`/stops/${stop.id}`} className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{stop.name}</p>
                      <p className="text-[10px] text-muted">
                        {isFirst ? 'Начална спирка' : isLast ? 'Крайна спирка' : `Спирка ${index + 1}`}
                        {' · '}
                        {stop.code}
                      </p>
                    </Link>

                    <button
                      type="button"
                      aria-label={
                        stopFavorite ? 'Премахни спирката от любими' : 'Добави спирката в любими'
                      }
                      onClick={() => {
                        toggleStopFavorite(stop.id);
                        showToast(
                          stopFavorite
                            ? 'Спирката е премахната от любими'
                            : 'Спирката е добавена в любими',
                        );
                      }}
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                        stopFavorite
                          ? 'text-rose-500'
                          : 'text-muted hover:bg-surface2 hover:text-ink',
                      )}
                    >
                      <Heart size={14} fill={stopFavorite ? 'currentColor' : 'none'} />
                    </button>
                  </li>
                );
              })}
            </ol>
          </Card>
        </section>

        {/* Разписание */}
        <section>
          <SectionHeader
            title="Разписание"
            subtitle="Изберете спирка и тип ден"
            action={
              <span className="flex items-center gap-1 text-[10px] text-muted">
                <CalendarDays size={11} />
                {dayType === 'weekday' ? 'Работен ден' : 'Почивен ден'}
              </span>
            }
          />

          <SegmentedControl
            className="mb-2.5"
            size="sm"
            value={dayType}
            onChange={setDayType}
            options={[
              { value: 'weekday', label: 'Работни дни' },
              { value: 'weekend', label: 'Почивни дни' },
            ]}
          />

          <div className="-mx-4 mb-2.5 flex gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar">
            {line.stopIds.map((stopId) => {
              const stop = getStop(stopId);
              if (!stop) return null;
              const active = stopId === activeScheduleStop;
              return (
                <button
                  key={stopId}
                  type="button"
                  onClick={() => setScheduleStopId(stopId)}
                  className={cn(
                    'shrink-0 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors',
                    active
                      ? 'border-brand bg-brand-soft text-brand-ink dark:text-brand'
                      : 'border-line bg-surface text-muted hover:text-ink',
                  )}
                >
                  {stop.name}
                </button>
              );
            })}
          </div>

          <Card className="!p-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-line bg-surface2 px-3.5 py-2">
              <span className="text-[11px] font-semibold text-ink">
                {getStop(activeScheduleStop)?.name}
              </span>
              <span className="text-[10px] text-muted">
                интервал {dayType === 'weekday' ? line.intervalMinutes : line.weekendIntervalMinutes}{' '}
                мин.
              </span>
            </div>

            <div className="max-h-64 overflow-y-auto scrollbar-thin">
              {schedule.map((group) => (
                <div
                  key={group.hour}
                  className="flex items-start gap-3 border-b border-line px-3.5 py-2 last:border-0"
                >
                  <span className="w-7 shrink-0 pt-0.5 text-[12px] font-bold text-brand">
                    {group.hour}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {group.times.map((time) => (
                      <span
                        key={`${group.hour}:${time}`}
                        className="rounded-md bg-surface2 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-ink"
                      >
                        {time}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* Информация */}
        <section>
          <SectionHeader title="Информация за линията" />
          <Card className="!p-0 overflow-hidden">
            <dl className="divide-y divide-line">
              <InfoRow
                icon={<Clock size={14} />}
                label="Първи курс"
                value={`${line.firstDeparture} ч.`}
              />
              <InfoRow
                icon={<Clock size={14} />}
                label="Последен курс"
                value={`${line.lastDeparture} ч.`}
              />
              <InfoRow
                icon={<ArrowUpDown size={14} />}
                label="Интервал (работни дни)"
                value={`на всеки ${line.intervalMinutes} мин.`}
              />
              <InfoRow
                icon={<ArrowUpDown size={14} />}
                label="Интервал (почивни дни)"
                value={`на всеки ${line.weekendIntervalMinutes} мин.`}
              />
              <InfoRow
                icon={<Ticket size={14} />}
                label="Цена на билет"
                value={formatPrice(line.fare)}
              />
              <InfoRow
                icon={<Route size={14} />}
                label="Дължина на маршрута"
                value={`${line.distanceKm.toFixed(1).replace('.', ',')} км`}
              />
            </dl>
          </Card>
        </section>

        {/* Действия */}
        <section className="space-y-2">
          <Link to="/planner" className="block">
            <Button fullWidth size="lg" icon={<Route size={17} />}>
              Планирай пътуване с тази линия
            </Button>
          </Link>
          <Link to="/map" className="block">
            <Button fullWidth size="lg" variant="outline" icon={<MapPin size={17} />}>
              Виж автобусите на картата
            </Button>
          </Link>
        </section>

        <p className="text-center text-[10px] leading-relaxed text-muted">
          Разписанието е демонстрационно и не представлява официална информация.
        </p>
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 px-3.5 py-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface2 text-muted">
        {icon}
      </span>
      <dt className="flex-1 text-[12px] text-muted">{label}</dt>
      <dd className="text-[12px] font-semibold text-ink">{value}</dd>
    </div>
  );
}
