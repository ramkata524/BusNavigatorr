import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bus,
  ChevronDown,
  Clock,
  Gauge,
  Layers,
  Locate,
  MapPin,
  RefreshCw,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getCity } from '@/data/cities';
import { getLine, linesOfCity } from '@/data/lines';
import { getStop, stopsOfCity } from '@/data/stops';
import { clockNow, formatMinutes } from '@/lib/format';
import { directionLabel, getLinePath, minutesToNextStopFor } from '@/lib/simulation';
import { cn } from '@/lib/cn';
import { MapView, type MapMarker } from '@/components/map/MapView';
import { useBusSimulation } from '@/hooks/useBusSimulation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LineBadge } from '@/components/ui/LineBadge';
import { Button } from '@/components/ui/Button';

type LayerMode = 'all' | 'stops' | 'buses';

export function MapPage() {
  const { cityId, settings } = useApp();
  const city = getCity(cityId);
  const cityLines = useMemo(() => linesOfCity(cityId), [cityId]);
  const cityStops = useMemo(() => stopsOfCity(cityId), [cityId]);

  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [layer, setLayer] = useState<LayerMode>('all');
  const [linePickerOpen, setLinePickerOpen] = useState(false);
  const [followBus, setFollowBus] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const buses = useBusSimulation(cityId, selectedLineId ? [selectedLineId] : undefined);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setSelectedBusId(null);
    setFollowBus(false);
  }, [selectedLineId, cityId]);

  const selectedBus = buses.find((bus) => bus.id === selectedBusId) ?? null;
  const selectedBusLine = selectedBus ? getLine(selectedBus.lineId) : null;

  const visibleStops = useMemo(() => {
    if (layer === 'buses') return [];
    if (!selectedLineId) return cityStops;
    const line = getLine(selectedLineId);
    if (!line) return cityStops;
    return line.stopIds.map((id) => getStop(id)).filter((stop): stop is NonNullable<typeof stop> => Boolean(stop));
  }, [layer, selectedLineId, cityStops]);

  const markers = useMemo<MapMarker[]>(() => {
    const result: MapMarker[] = [];

    for (const stop of visibleStops) {
      result.push({
        id: `stop-${stop.id}`,
        position: stop.position,
        html: '<div class="stop-pin"></div>',
        className: '',
        zIndex: 100,
      });
    }

    if (layer !== 'stops') {
      for (const bus of buses) {
        const line = getLine(bus.lineId);
        if (!line) continue;
        const selected = bus.id === selectedBusId;

        result.push({
          id: `bus-${bus.id}`,
          position: bus.position,
          html: `<div class="bus-pin ${selected ? 'bus-pin--selected' : ''}" style="--pin-color:${line.color}">${line.number}</div>`,
          className: 'bus-marker',
          zIndex: selected ? 600 : 300,
          onClick: () => {
            setSelectedBusId(bus.id);
            setFollowBus(false);
          },
        });
      }
    }

    return result;
  }, [visibleStops, buses, layer, selectedBusId]);

  const polylines = useMemo(() => {
    if (!selectedLineId) return [];
    const line = getLine(selectedLineId);
    if (!line) return [];
    const path = getLinePath(line);
    return [
      {
        id: line.id,
        points: path.measured.points,
        color: line.color,
        weight: 5,
        opacity: 0.85,
      },
    ];
  }, [selectedLineId]);

  const fitPoints = useMemo(() => {
    if (selectedLineId) {
      const line = getLine(selectedLineId);
      if (line) {
        return line.stopIds
          .map((id) => getStop(id)?.position)
          .filter((p): p is NonNullable<typeof p> => Boolean(p));
      }
    }
    return cityStops.map((stop) => stop.position);
  }, [selectedLineId, cityStops]);

  const center = selectedBus ? selectedBus.position : city.center;
  const zoom = selectedBus && followBus ? 16 : selectedLineId ? 13 : city.zoom;

  const selectedLine = selectedLineId ? getLine(selectedLineId) : null;

  return (
    <div className="relative h-full">
      <div className="absolute inset-0 z-0 isolate">
        <MapView
          center={center}
          zoom={zoom}
          markers={markers}
          polylines={polylines}
          fitPoints={followBus ? undefined : fitPoints}
          dark={settings.theme === 'dark'}
          onMapClick={() => {
            setSelectedBusId(null);
            setLinePickerOpen(false);
          }}
        />
      </div>

      {/* Горен панел */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 p-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLinePickerOpen((open) => !open)}
            className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-surface px-3 shadow-float backdrop-blur"
          >
            {selectedLine ? (
              <>
                <LineBadge line={selectedLine} size="sm" />
                <span className="min-w-0 flex-1 truncate text-left text-[12px] font-semibold text-ink">
                  Линия {selectedLine.number} · {selectedLine.name}
                </span>
              </>
            ) : (
              <>
                <Layers size={15} className="shrink-0 text-brand" />
                <span className="min-w-0 flex-1 truncate text-left text-[12px] font-semibold text-ink">
                  Всички линии в {city.name}
                </span>
              </>
            )}
            <ChevronDown
              size={15}
              className={cn(
                'shrink-0 text-muted transition-transform',
                linePickerOpen && 'rotate-180',
              )}
            />
          </button>

          <button
            type="button"
            onClick={() => setLayer(layer === 'all' ? 'buses' : layer === 'buses' ? 'stops' : 'all')}
            aria-label="Превключи слоевете на картата"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink shadow-float backdrop-blur"
          >
            {layer === 'all' ? (
              <Layers size={17} />
            ) : layer === 'buses' ? (
              <Bus size={17} />
            ) : (
              <MapPin size={17} />
            )}
          </button>
        </div>

        {linePickerOpen && (
          <div className="pointer-events-auto mt-1.5 max-h-64 animate-pop-in overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-float scrollbar-thin">
            <button
              type="button"
              onClick={() => {
                setSelectedLineId(null);
                setLinePickerOpen(false);
              }}
              className={cn(
                'flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12px] font-medium transition-colors',
                !selectedLineId ? 'bg-brand-soft text-brand-ink dark:text-brand' : 'text-ink hover:bg-surface2',
              )}
            >
              <Layers size={14} />
              Всички линии
            </button>
            {cityLines.map((line) => (
              <button
                key={line.id}
                type="button"
                onClick={() => {
                  setSelectedLineId(line.id);
                  setLinePickerOpen(false);
                }}
                className={cn(
                  'flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors',
                  line.id === selectedLineId ? 'bg-brand-soft' : 'hover:bg-surface2',
                )}
              >
                <LineBadge line={line} size="sm" />
                <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-ink">
                  {line.name}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="pointer-events-auto mt-2 flex items-center gap-1.5">
          <span className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-muted shadow-sm backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Симулация · {buses.length} автобуса
          </span>
          <span className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-muted shadow-sm backdrop-blur">
            <Clock size={10} />
            {clockNow(now)} ч.
          </span>
        </div>
      </div>

      {/* Долен панел */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3">
        {selectedBus && selectedBusLine ? (
          <Card className="pointer-events-auto animate-slide-up !p-0 overflow-hidden shadow-float">
            <div className="flex items-start gap-3 p-3.5">
              <LineBadge line={selectedBusLine} size="lg" />

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-ink">
                      Линия {selectedBusLine.number}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                      <ArrowRight size={11} />
                      {directionLabel(selectedBusLine, selectedBus.direction)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedBusId(null)}
                    aria-label="Затвори"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface2"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-surface2 px-2 py-1.5">
                    <p className="flex items-center gap-1 text-[9px] font-medium text-muted">
                      <MapPin size={9} /> Следваща спирка
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-semibold text-ink">
                      {getStop(selectedBus.nextStopId)?.name ?? '—'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-surface2 px-2 py-1.5">
                    <p className="flex items-center gap-1 text-[9px] font-medium text-muted">
                      <Clock size={9} /> Пристигане
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-ink">
                      след ~{minutesToNextStopFor(selectedBus)} мин.
                    </p>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <Badge tone="info" dot>
                    Симулирана позиция
                  </Badge>
                  <span className="flex items-center gap-1 text-[10px] text-muted">
                    <Gauge size={10} />
                    {selectedBus.speedKmh} км/ч
                  </span>
                  <span className="text-[10px] text-muted">
                    · обновено {clockNow(new Date(selectedBus.updatedAt))} ч.
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 border-t border-line bg-surface2/60 px-3.5 py-2.5">
              <Button
                size="sm"
                variant={followBus ? 'primary' : 'outline'}
                className="flex-1"
                icon={<Locate size={14} />}
                onClick={() => setFollowBus((value) => !value)}
              >
                {followBus ? 'Следвам' : 'Следвай'}
              </Button>
              <Link to={`/lines/${selectedBusLine.id}`} className="flex-1">
                <Button size="sm" variant="outline" fullWidth icon={<Bus size={14} />}>
                  Детайли
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <Card className="pointer-events-auto !p-3 shadow-float">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Bus size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-ink">
                  {buses.length} автобуса в движение
                </p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                  Докоснете автобус за информация. Позициите са симулирани.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLineId(null)}
                aria-label="Покажи всички линии"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface2"
              >
                <RefreshCw size={14} />
              </button>
            </div>

            {selectedLine && (
              <div className="mt-2.5 flex items-center justify-between rounded-lg bg-surface2 px-2.5 py-1.5">
                <span className="text-[10px] text-muted">
                  {selectedLine.stopIds.length} спирки ·{' '}
                  {formatMinutes(selectedLine.durationMinutes)}
                </span>
                <Link
                  to={`/lines/${selectedLine.id}`}
                  className="flex items-center gap-0.5 text-[10px] font-semibold text-brand"
                >
                  Разписание <ArrowRight size={10} />
                </Link>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
