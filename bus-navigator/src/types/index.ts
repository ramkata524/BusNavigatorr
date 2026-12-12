export interface LatLng {
  lat: number;
  lng: number;
}

export type CityId =
  | 'dobrich'
  | 'sofia'
  | 'varna'
  | 'plovdiv'
  | 'burgas'
  | 'pleven'
  | 'sliven'
  | 'yambol';

export interface City {
  id: CityId;
  name: string;
  region: string;
  center: LatLng;
  zoom: number;
  note: string;
}

export interface Stop {
  id: string;
  name: string;
  cityId: CityId;
  position: LatLng;
  code: string;
}

export type LineType = 'bus' | 'trolley' | 'tram';

export interface Line {
  id: string;
  number: string;
  cityId: CityId;
  name: string;
  type: LineType;
  color: string;
  stopIds: string[];
  firstDeparture: string;
  lastDeparture: string;
  intervalMinutes: number;
  weekendIntervalMinutes: number;
  fare: number;
  distanceKm: number;
  durationMinutes: number;
  accessible: boolean;
}

export type AlertStatus = 'unconfirmed' | 'confirmed' | 'resolved';

export type AlertCategory =
  | 'delay'
  | 'cancelled'
  | 'out-of-service'
  | 'route-change'
  | 'stop-closed'
  | 'other';

export type AlertSource = 'official' | 'user';

export interface Alert {
  id: string;
  title: string;
  description: string;
  cityId: CityId;
  lineId?: string;
  category: AlertCategory;
  status: AlertStatus;
  createdAt: string;
  source: AlertSource;
  author?: string;
}

export interface SavedRoute {
  id: string;
  cityId: CityId;
  fromStopId: string;
  toStopId: string;
  label: string;
  createdAt: string;
}

export interface Favorites {
  lines: string[];
  stops: string[];
  routes: SavedRoute[];
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface NotificationSettings {
  favoriteLines: boolean;
  delays: boolean;
  routeChanges: boolean;
  sound: boolean;
}

export interface Settings {
  theme: ThemeMode;
  language: 'bg';
  notifications: NotificationSettings;
}

export interface ItineraryLeg {
  lineId: string;
  fromStopId: string;
  toStopId: string;
  stopIds: string[];
  minutes: number;
}

export interface Itinerary {
  id: string;
  legs: ItineraryLeg[];
  totalMinutes: number;
  transfers: number;
  stopCount: number;
}

export interface SimulatedBus {
  id: string;
  lineId: string;
  cityId: CityId;
  position: LatLng;
  bearing: number;
  direction: 'outbound' | 'inbound';
  nextStopId: string;
  speedKmh: number;
  updatedAt: number;
}
