import type { Alert, City, CityId, Line, Stop } from '@/types';
import { CITIES } from '@/data/cities';
import { LINES } from '@/data/lines';
import { STOPS } from '@/data/stops';
import { DEMO_ALERTS } from '@/data/alerts';

/**
 * Слой за достъп до данни.
 *
 * В прототипа всички функции връщат локални демонстрационни данни.
 * При свързване с FastAPI сървър е достатъчно да се заменят телата на
 * функциите с `fetch` заявки към съответните endpoint-и — интерфейсът
 * на компонентите остава непроменен.
 *
 * Пример:
 *   export async function fetchLines(cityId: CityId): Promise<Line[]> {
 *     const response = await fetch(`${API_BASE}/cities/${cityId}/lines`);
 *     return response.json();
 *   }
 */

export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export function fetchCities(): City[] {
  return CITIES;
}

export function fetchLines(cityId?: CityId): Line[] {
  return cityId ? LINES.filter((line) => line.cityId === cityId) : LINES;
}

export function fetchStops(cityId?: CityId): Stop[] {
  return cityId ? STOPS.filter((stop) => stop.cityId === cityId) : STOPS;
}

export function fetchAlerts(cityId?: CityId): Alert[] {
  return cityId ? DEMO_ALERTS.filter((alert) => alert.cityId === cityId) : DEMO_ALERTS;
}
