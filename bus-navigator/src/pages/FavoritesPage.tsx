import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bus,
  Clock,
  Heart,
  MapPin,
  Route,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getCity } from '@/data/cities';
import { getLine } from '@/data/lines';
import { getStop } from '@/data/stops';
import { formatMinutes } from '@/lib/format';
import { Card, SectionHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LineBadge } from '@/components/ui/LineBadge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { SegmentedControl } from '@/components/ui/SegmentedControl';

type Tab = 'lines' | 'stops' | 'routes';

export function FavoritesPage() {
  const {
    cityId,
    favorites,
    toggleLineFavorite,
    toggleStopFavorite,
    removeRouteFavorite,
    showToast,
  } = useApp();
  const [tab, setTab] = useState<Tab>('lines');

  const city = getCity(cityId);

  const favoriteLines = useMemo(
    () => favorites.lines.map((id) => getLine(id)).filter((line): line is NonNullable<typeof line> => Boolean(line)),
    [favorites.lines],
  );

  const favoriteStops = useMemo(
    () => favorites.stops.map((id) => getStop(id)).filter((stop): stop is NonNullable<typeof stop> => Boolean(stop)),
    [favorites.stops],
  );

  const total = favoriteLines.length + favoriteStops.length + favorites.routes.length;

  return (
    <div className="px-4 pb-6 pt-4">
      <header className="mb-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Любими</h1>
        <p className="mt-0.5 text-[13px] text-muted">
          {total > 0 ? `${total} запазени елемента` : 'Запазени линии, спирки и маршрути'}
        </p>
      </header>

      <SegmentedControl
        className="mb-4"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'lines', label: `Линии (${favoriteLines.length})` },
          { value: 'stops', label: `Спирки (${favoriteStops.length})` },
          { value: 'routes', label: `Маршрути (${favorites.routes.length})` },
        ]}
      />

      {tab === 'lines' && (
        <>
          {favoriteLines.length === 0 ? (
            <EmptyState
              icon={<Bus size={22} />}
              title="Няма любими линии"
              description="Отворете списъка с линии и докоснете сърцето, за да запазите линия тук."
              action={
                <Link to="/lines">
                  <Button size="sm" variant="secondary">
                    Разгледай линиите
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {favoriteLines.map((line) => {
                const lineCity = getCity(line.cityId);
                return (
                  <Card key={line.id} className="!p-0" interactive>
                    <div className="flex items-center gap-3 p-3.5">
                      <Link
                        to={`/lines/${line.id}`}
                        className="flex min-w-0 flex-1 items-center gap-3"
                      >
                        <LineBadge line={line} size="lg" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-bold text-ink">
                            Линия {line.number}
                          </p>
                          <p className="truncate text-[11px] text-muted">{line.name}</p>
                          <div className="mt-1 flex items-center gap-2 text-[10px] text-muted">
                            <span className="flex items-center gap-0.5">
                              <MapPin size={9} />
                              {lineCity.name}
                            </span>
                            <span className="flex items-center gap-0.5">
                              <Clock size={9} />
                              {formatMinutes(line.durationMinutes)}
                            </span>
                          </div>
                        </div>
                      </Link>

                      <button
                        type="button"
                        aria-label={`Премахни линия ${line.number} от любими`}
                        onClick={() => {
                          toggleLineFavorite(line.id);
                          showToast(`Линия ${line.number} е премахната от любими`);
                        }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-rose-500 transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      >
                        <Heart size={16} fill="currentColor" />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'stops' && (
        <>
          {favoriteStops.length === 0 ? (
            <EmptyState
              icon={<MapPin size={22} />}
              title="Няма любими спирки"
              description="Отворете спирка или маршрут на линия и я запазете с иконата на сърцето."
              action={
                <Link to="/map">
                  <Button size="sm" variant="secondary">
                    Отвори картата
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {favoriteStops.map((stop) => {
                const stopCity = getCity(stop.cityId);
                return (
                  <Card key={stop.id} className="!p-0" interactive>
                    <div className="flex items-center gap-3 p-3.5">
                      <Link to={`/stops/${stop.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                          <MapPin size={18} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-bold text-ink">{stop.name}</p>
                          <p className="text-[11px] text-muted">
                            {stopCity.name} · код {stop.code}
                          </p>
                        </div>
                      </Link>

                      <button
                        type="button"
                        aria-label="Премахни спирката от любими"
                        onClick={() => {
                          toggleStopFavorite(stop.id);
                          showToast('Спирката е премахната от любими');
                        }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-rose-500 transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      >
                        <Heart size={16} fill="currentColor" />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'routes' && (
        <>
          {favorites.routes.length === 0 ? (
            <EmptyState
              icon={<Route size={22} />}
              title="Няма запазени маршрути"
              description="Планирайте пътуване и запазете резултата, за да го намерите бързо следващия път."
              action={
                <Link to="/planner">
                  <Button size="sm" variant="secondary">
                    Планирай пътуване
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {favorites.routes.map((route) => {
                const from = getStop(route.fromStopId);
                const to = getStop(route.toStopId);
                const routeCity = getCity(route.cityId);

                return (
                  <Card key={route.id} className="!p-0">
                    <div className="flex items-start gap-3 p-3.5">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                        <Route size={18} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-bold text-ink">
                          {from?.name ?? '—'} → {to?.name ?? '—'}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">{routeCity.name}</p>

                        <div className="mt-2 flex items-center gap-2">
                          <Link to="/planner">
                            <Button size="sm" variant="secondary" icon={<ArrowRight size={13} />}>
                              Отвори в планировчика
                            </Button>
                          </Link>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-label="Изтрий маршрута"
                        onClick={() => {
                          removeRouteFavorite(route.id);
                          showToast('Маршрутът е премахнат от любими');
                        }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {total > 0 && (
        <section className="mt-5">
          <SectionHeader title="Съвет" />
          <Card className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <Heart size={15} />
            </span>
            <p className="text-[11px] leading-relaxed text-muted">
              Любимите елементи се запазват в устройството и остават налични след презареждане на
              приложението. В {city.name} имате {favoriteLines.filter((line) => line.cityId === cityId).length}{' '}
              запазени линии.
            </p>
          </Card>
        </section>
      )}

      {total > 0 && (
        <div className="mt-4 flex justify-center">
          <Badge tone="neutral">Съхранено локално в браузъра</Badge>
        </div>
      )}
    </div>
  );
}
