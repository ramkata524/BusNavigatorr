import type { CityId, LatLng, Line, SimulatedBus } from '@/types';
import { LINES } from '@/data/lines';
import { getStop } from '@/data/stops';
import { haversineKm, measurePath, pointAtDistance, smoothPath, type MeasuredPath } from '@/lib/geo';

const SAMPLES_PER_SEGMENT = 14;

export interface LinePath {
  lineId: string;
  measured: MeasuredPath;
  /** Разстояние по пътя (км) до всяка спирка от маршрута. */
  stopDistances: number[];
  totalKm: number;
}

const pathCache = new Map<string, LinePath>();

export function getLinePath(line: Line): LinePath {
  const cached = pathCache.get(line.id);
  if (cached) return cached;

  const stopPoints: LatLng[] = line.stopIds
    .map((id) => getStop(id)?.position)
    .filter((p): p is LatLng => Boolean(p));

  const smoothed = smoothPath(stopPoints, SAMPLES_PER_SEGMENT);
  const measured = measurePath(smoothed);

  const stopDistances = stopPoints.map((_, index) => {
    const sampleIndex = Math.min(index * SAMPLES_PER_SEGMENT, measured.cumulative.length - 1);
    return measured.cumulative[sampleIndex] ?? 0;
  });

  const result: LinePath = {
    lineId: line.id,
    measured,
    stopDistances,
    totalKm: measured.totalKm,
  };

  pathCache.set(line.id, result);
  return result;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/** Детерминиран „шум“ в интервала [0, 1) за дадена линия и индекс. */
function seededUnit(seed: string, index: number): number {
  return (hashString(`${seed}:${index}`) % 10000) / 10000;
}

export interface BusState {
  id: string;
  lineId: string;
  cityId: CityId;
  /** Изминато разстояние по пътя в км. */
  distance: number;
  direction: 1 | -1;
  speedKmh: number;
}

export function createBusesForLine(line: Line): BusState[] {
  const path = getLinePath(line);
  const count = line.durationMinutes > 35 ? 3 : 2;

  return Array.from({ length: count }, (_, index) => {
    const offset = seededUnit(line.id, index) * path.totalKm;
    return {
      id: `${line.id}-bus-${index + 1}`,
      lineId: line.id,
      cityId: line.cityId,
      distance: offset,
      direction: index % 2 === 0 ? 1 : -1,
      speedKmh: 18 + seededUnit(line.id, index + 10) * 10,
    };
  });
}

export function createAllBuses(): BusState[] {
  return LINES.flatMap((line) => createBusesForLine(line));
}

function nextStopIndex(path: LinePath, distance: number, direction: 1 | -1): number {
  const { stopDistances } = path;

  if (direction === 1) {
    for (let i = 0; i < stopDistances.length; i += 1) {
      if (stopDistances[i] > distance + 0.02) return i;
    }
    return stopDistances.length - 1;
  }

  for (let i = stopDistances.length - 1; i >= 0; i -= 1) {
    if (stopDistances[i] < distance - 0.02) return i;
  }
  return 0;
}

export function advanceBus(bus: BusState, line: Line, deltaSeconds: number): BusState {
  const path = getLinePath(line);
  const step = (bus.speedKmh / 3600) * deltaSeconds;

  let distance = bus.distance + step * bus.direction;
  let direction = bus.direction;

  // Автобусът се обръща в краищата на маршрута (двупосочно движение).
  if (distance >= path.totalKm) {
    distance = path.totalKm - (distance - path.totalKm);
    direction = -1;
  } else if (distance <= 0) {
    distance = -distance;
    direction = 1;
  }

  return { ...bus, distance, direction };
}

export function toSimulatedBus(bus: BusState, line: Line, now: number): SimulatedBus {
  const path = getLinePath(line);
  const point = pointAtDistance(path.measured, bus.distance);
  const stopIndex = nextStopIndex(path, bus.distance, bus.direction);

  return {
    id: bus.id,
    lineId: line.id,
    cityId: bus.cityId,
    position: point.position,
    bearing: bus.direction === 1 ? point.bearing : (point.bearing + 180) % 360,
    direction: bus.direction === 1 ? 'outbound' : 'inbound',
    nextStopId: line.stopIds[stopIndex] ?? line.stopIds[line.stopIds.length - 1],
    speedKmh: Math.round(bus.speedKmh),
    updatedAt: now,
  };
}

/** Приблизително време до следващата спирка за вече изчислена позиция. */
export function minutesToNextStopFor(bus: SimulatedBus): number {
  const nextStop = getStop(bus.nextStopId);
  if (!nextStop) return 1;

  const km = haversineKm(bus.position, nextStop.position);
  const speed = Math.max(8, bus.speedKmh);
  return Math.max(1, Math.round((km / speed) * 60));
}

export function directionLabel(line: Line, direction: 'outbound' | 'inbound'): string {
  const first = getStop(line.stopIds[0])?.name ?? '';
  const last = getStop(line.stopIds[line.stopIds.length - 1])?.name ?? '';
  return direction === 'outbound' ? `към ${last}` : `към ${first}`;
}
