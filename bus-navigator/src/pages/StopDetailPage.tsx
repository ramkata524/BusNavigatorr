import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Clock,
  Heart,
  MapPin,
  Route,
  TriangleAlert,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getStop } from '@/data/stops';
import { getCity } from '@/data/cities';
import { linesServingStop } from '@/data/lines';
import { ALERT_CATEGORY_LABEL, ALERT_STATUS_LABEL } from '@/data/alerts';
import { upcomingDepartures } from '@/lib/schedule';
import { relativeTime } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Card, SectionHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LineBadge } from '@/components/ui/LineBadge';
import { Button } from '@/components/ui/Button';
import { MapView } from '@/components/map/MapView';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function StopDetailPage() {
  const { stopId } = useParams<{ stopId: string }>();
  const navigate = useNavigate();
  const { alerts, isStopFavorite, toggleStopFavorite, showToast } = useApp();

  const stop = stopId ? getStop(stopId) : undefined;
  const lines = useMemo(() => (stopId ? linesServingStop(stopId) : []), [stopId]);

  const stopAlerts = useMemo(
    () =>
      alerts.filter(
        (alert) =>
          alert.status !== 'resolved' &&
          (alert.lineId ? lines.some((line) => line.id === alert.lineId) : false),
      ),
    [alerts, lines],
  );

  if (!stop) return <NotFoundPage />;

  const city = getCity(stop.cityId);
  const favorite = isStopFavorite(stop.id);

  return (
    <div className="pb-6">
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
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <MapPin size={22} />
          </span>

          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-extrabold leading-tight tracking-tight text-ink">
              {stop.name}
            </h1>
            <p className="mt-0.5 text-[12px] text-muted">
              {city.name} · код {stop.code}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone="brand">{lines.length} линии</Badge>
              <Badge tone="neutral">Спирка</Badge>
            </div>
          </div>

          <button
            type="button"
            aria-label={favorite ? 'Премахни от любими' : 'Добави в любими'}
            aria-pressed={favorite}
            onClick={() => {
              toggleStopFavorite(stop.id);
              showToast(
                favorite ? 'Спирката е премахната от любими' : 'Спирката е добавена в любими',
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
      </div>

      <div className="space-y-5 px-4 pt-4">
        {/* Карта */}
        <Card className="!p-0 overflow-hidden">
          <div className="h-44">
            <MapView
              center={stop.position}
              zoom={16}
              markers={[
                {
                  id: stop.id,
                  position: stop.position,
                  html: '<div class="stop-pin stop-pin--active"></div>',
                  className: '',
                  zIndex: 200,
                },
              ]}
            />
          </div>
        </Card>

        {/* Линии */}
        <section>
          <SectionHeader
            title="Линии на тази спирка"
            subtitle={`${lines.length} линии обслужват спирката`}
          />

          {lines.length === 0 ? (
            <Card className="text-center text-[12px] text-muted">
              Няма демонстрационни линии за тази спирка.
            </Card>
          ) : (
            <div className="space-y-2">
              {lines.map((line) => {
                const departures = upcomingDepartures(line, stop.id, 2);
                return (
                  <Card key={line.id} className="!p-0" interactive>
                    <Link to={`/lines/${line.id}`} className="flex items-center gap-3 p-3.5">
                      <LineBadge line={line} size="md" />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-ink">
                          Линия {line.number}
                        </p>
                        <p className="truncate text-[11px] text-muted">{line.name}</p>
                      </div>

                      <div className="shrink-0 text-right">
                        {departures.length > 0 ? (
                          <>
                            <p className="text-[13px] font-bold tabular-nums text-ink">
                              {departures[0].time}
                            </p>
                            <p className="text-[10px] text-brand">
                              след {departures[0].inMinutes} мин.
                            </p>
                          </>
                        ) : (
                          <p className="text-[10px] text-muted">няма курсове</p>
                        )}
                      </div>

                      <ArrowRight size={14} className="shrink-0 text-muted" />
                    </Link>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Известия */}
        {stopAlerts.length > 0 && (
          <section>
            <SectionHeader title="Известия за линиите" />
            <div className="space-y-2">
              {stopAlerts.slice(0, 3).map((alert) => (
                <Card key={alert.id} className="!p-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                      <TriangleAlert size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-semibold leading-snug text-ink">
                        {alert.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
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

        {/* Действия */}
        <section className="space-y-2">
          <Link to="/planner" className="block">
            <Button fullWidth size="lg" icon={<Route size={17} />}>
              Планирай пътуване оттук
            </Button>
          </Link>
          <Link to="/map" className="block">
            <Button fullWidth size="lg" variant="outline" icon={<Bus size={17} />}>
              Виж на картата
            </Button>
          </Link>
        </section>

        <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted">
          <Clock size={11} />
          Разписанията са демонстрационни
        </div>
      </div>
    </div>
  );
}
