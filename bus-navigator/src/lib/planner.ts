import type { CityId, Itinerary, ItineraryLeg, Line } from '@/types';
import { LINES, linesOfCity } from '@/data/lines';
import { getStop } from '@/data/stops';
import { haversineKm } from '@/lib/geo';

/** Средна скорост за градски транспорт, използвана в демонстрационните изчисления. */
const AVERAGE_SPEED_KMH = 19;
const TRANSFER_PENALTY_MINUTES = 8;
const MAX_TRANSFERS = 2;

interface Ride {
  line: Line;
  fromIndex: number;
  toIndex: number;
  stopIds: string[];
  minutes: number;
}

function rideBetween(line: Line, fromStopId: string, toStopId: string): Ride | null {
  const fromIndex = line.stopIds.indexOf(fromStopId);
  const toIndex = line.stopIds.indexOf(toStopId);

  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return null;

  const forward = fromIndex < toIndex;
  const stopIds = forward
    ? line.stopIds.slice(fromIndex, toIndex + 1)
    : line.stopIds.slice(toIndex, fromIndex + 1).reverse();

  const minutes = estimateMinutes(stopIds);

  return { line, fromIndex, toIndex, stopIds, minutes };
}

function estimateMinutes(stopIds: string[]): number {
  let km = 0;
  for (let i = 1; i < stopIds.length; i += 1) {
    const a = getStop(stopIds[i - 1]);
    const b = getStop(stopIds[i]);
    if (a && b) km += haversineKm(a.position, b.position);
  }

  // Добавяме 0.35 км на престой и маневри на всяка спирка.
  const effectiveKm = km + stopIds.length * 0.35;
  return Math.max(3, Math.round((effectiveKm / AVERAGE_SPEED_KMH) * 60));
}

function toLeg(ride: Ride): ItineraryLeg {
  return {
    lineId: ride.line.id,
    fromStopId: ride.stopIds[0],
    toStopId: ride.stopIds[ride.stopIds.length - 1],
    stopIds: ride.stopIds,
    minutes: ride.minutes,
  };
}

function buildItinerary(rides: Ride[]): Itinerary {
  const legs = rides.map(toLeg);
  const rideMinutes = legs.reduce((sum, leg) => sum + leg.minutes, 0);
  const transferMinutes = Math.max(0, legs.length - 1) * TRANSFER_PENALTY_MINUTES;
  const stopCount = legs.reduce((sum, leg) => sum + leg.stopIds.length - 1, 0);

  return {
    id: legs.map((leg) => `${leg.lineId}:${leg.fromStopId}-${leg.toStopId}`).join('|'),
    legs,
    totalMinutes: rideMinutes + transferMinutes,
    transfers: Math.max(0, legs.length - 1),
    stopCount,
  };
}

/**
 * Демонстрационен алгоритъм за планиране на пътуване.
 * Търси директен маршрут, а при липса — маршрут с едно или две прекачвания.
 */
export function planTrip(cityId: CityId, fromStopId: string, toStopId: string): Itinerary[] {
  if (!fromStopId || !toStopId || fromStopId === toStopId) return [];

  const cityLines = linesOfCity(cityId);
  const results: Itinerary[] = [];

  // 1. Директни маршрути
  for (const line of cityLines) {
    const ride = rideBetween(line, fromStopId, toStopId);
    if (ride) results.push(buildItinerary([ride]));
  }

  // 2. Маршрути с едно прекачване
  if (results.length < 3) {
    for (const firstLine of cityLines) {
      const fromIndex = firstLine.stopIds.indexOf(fromStopId);
      if (fromIndex === -1) continue;

      for (let i = fromIndex + 1; i < firstLine.stopIds.length; i += 1) {
        const transferStopId = firstLine.stopIds[i];
        if (transferStopId === toStopId) continue;

        for (const secondLine of cityLines) {
          if (secondLine.id === firstLine.id) continue;

          const secondRide = rideBetween(secondLine, transferStopId, toStopId);
          if (!secondRide) continue;

          const firstRide = rideBetween(firstLine, fromStopId, transferStopId);
          if (!firstRide) continue;

          results.push(buildItinerary([firstRide, secondRide]));
        }
      }
    }
  }

  // 3. Маршрути с две прекачвания (само ако все още няма резултат)
  if (results.length === 0) {
    for (const firstLine of cityLines) {
      const fromIndex = firstLine.stopIds.indexOf(fromStopId);
      if (fromIndex === -1) continue;

      for (let i = fromIndex + 1; i < firstLine.stopIds.length; i += 1) {
        const firstTransferId = firstLine.stopIds[i];
        if (firstTransferId === toStopId) continue;

        for (const secondLine of cityLines) {
          if (secondLine.id === firstLine.id) continue;

          const secondIndex = secondLine.stopIds.indexOf(firstTransferId);
          if (secondIndex === -1) continue;

          for (let j = secondIndex + 1; j < secondLine.stopIds.length; j += 1) {
            const secondTransferId = secondLine.stopIds[j];
            if (secondTransferId === toStopId) continue;

            for (const thirdLine of cityLines) {
              if (thirdLine.id === secondLine.id || thirdLine.id === firstLine.id) continue;

              const thirdRide = rideBetween(thirdLine, secondTransferId, toStopId);
              if (!thirdRide) continue;

              const firstRide = rideBetween(firstLine, fromStopId, firstTransferId);
              const secondRide = rideBetween(secondLine, firstTransferId, secondTransferId);
              if (!firstRide || !secondRide) continue;

              results.push(buildItinerary([firstRide, secondRide, thirdRide]));
            }
          }
        }
      }
    }
  }

  const unique = new Map<string, Itinerary>();
  for (const itinerary of results) {
    if (itinerary.transfers > MAX_TRANSFERS) continue;
    const existing = unique.get(itinerary.id);
    if (!existing || existing.totalMinutes > itinerary.totalMinutes) {
      unique.set(itinerary.id, itinerary);
    }
  }

  return [...unique.values()]
    .sort((a, b) => a.totalMinutes - b.totalMinutes || a.transfers - b.transfers)
    .slice(0, 4);
}

/** Всички линии в града, които обслужват дадена спирка. */
export function linesAtStop(stopId: string): Line[] {
  return LINES.filter((line) => line.stopIds.includes(stopId));
}
