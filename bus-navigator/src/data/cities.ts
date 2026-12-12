import type { City, CityId } from '@/types';

/**
 * Демонстрационни градове. Координатите са приблизителни центрове
 * и служат само за визуализация на прототипа.
 */
export const CITIES: City[] = [
  {
    id: 'dobrich',
    name: 'Добрич',
    region: 'Североизточен район',
    center: { lat: 43.5725, lng: 27.8273 },
    zoom: 14,
    note: 'Демонстрационна мрежа с 5 линии',
  },
  {
    id: 'sofia',
    name: 'София',
    region: 'Югозападен район',
    center: { lat: 42.6977, lng: 23.3219 },
    zoom: 12,
    note: 'Демонстрационна мрежа с 6 линии',
  },
  {
    id: 'varna',
    name: 'Варна',
    region: 'Североизточен район',
    center: { lat: 43.2141, lng: 27.9147 },
    zoom: 12,
    note: 'Демонстрационна мрежа с 5 линии',
  },
  {
    id: 'plovdiv',
    name: 'Пловдив',
    region: 'Южен централен район',
    center: { lat: 42.1354, lng: 24.7453 },
    zoom: 13,
    note: 'Демонстрационна мрежа с 5 линии',
  },
  {
    id: 'burgas',
    name: 'Бургас',
    region: 'Югоизточен район',
    center: { lat: 42.5048, lng: 27.4626 },
    zoom: 12,
    note: 'Демонстрационна мрежа с 5 линии',
  },
  {
    id: 'pleven',
    name: 'Плевен',
    region: 'Северозападен район',
    center: { lat: 43.417, lng: 24.6067 },
    zoom: 13,
    note: 'Демонстрационна мрежа с 4 линии',
  },
  {
    id: 'sliven',
    name: 'Сливен',
    region: 'Югоизточен район',
    center: { lat: 42.6817, lng: 26.3229 },
    zoom: 13,
    note: 'Демонстрационна мрежа с 3 линии',
  },
  {
    id: 'yambol',
    name: 'Ямбол',
    region: 'Югоизточен район',
    center: { lat: 42.4842, lng: 26.5035 },
    zoom: 13,
    note: 'Демонстрационна мрежа с 3 линии',
  },
];

export const CITY_MAP: Record<CityId, City> = CITIES.reduce(
  (acc, city) => {
    acc[city.id] = city;
    return acc;
  },
  {} as Record<CityId, City>,
);

export const DEFAULT_CITY: CityId = 'dobrich';

export function getCity(id: CityId): City {
  return CITY_MAP[id];
}
