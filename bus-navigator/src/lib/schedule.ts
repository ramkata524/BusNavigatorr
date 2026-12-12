import type { Line } from '@/types';
import { getStop } from '@/data/stops';
import { haversineKm } from '@/lib/geo';

export type DayType = 'weekday' | 'weekend';

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function toTime(minutes: number): string {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function intervalFor(line: Line, dayType: DayType): number {
  return dayType === 'weekend' ? line.weekendIntervalMinutes : line.intervalMinutes;
}

/** Часове на тръгване от началната спирка. */
export function generateDepartures(line: Line, dayType: DayType): string[] {
  const start = toMinutes(line.firstDeparture);
  const end = toMinutes(line.lastDeparture);
  const interval = intervalFor(line, dayType);

  const departures: string[] = [];
  for (let t = start; t <= end; t += interval) {
    departures.push(toTime(t));
  }
  return departures;
}

/** Приблизително време от началната спирка до дадена спирка (в минути). */
export function stopOffsetMinutes(line: Line, stopId: string): number {
  const index = line.stopIds.indexOf(stopId);
  if (index <= 0) return 0;

  let km = 0;
  for (let i = 1; i <= index; i += 1) {
    const a = getStop(line.stopIds[i - 1]);
    const b = getStop(line.stopIds[i]);
    if (a && b) km += haversineKm(a.position, b.position);
  }

  const share = km / Math.max(0.1, line.distanceKm);
  return Math.round(share * line.durationMinutes);
}

export interface UpcomingDeparture {
  time: string;
  inMinutes: number;
}

/** Следващи тръгвания от дадена спирка спрямо текущия час. */
export function upcomingDepartures(
  line: Line,
  stopId: string,
  count = 4,
  now: Date = new Date(),
): UpcomingDeparture[] {
  const dayType: DayType = now.getDay() === 0 || now.getDay() === 6 ? 'weekend' : 'weekday';
  const offset = stopOffsetMinutes(line, stopId);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const departures = generateDepartures(line, dayType)
    .map((time) => toMinutes(time) + offset)
    .filter((minutes) => minutes >= nowMinutes)
    .slice(0, count);

  return departures.map((minutes) => ({
    time: toTime(minutes),
    inMinutes: minutes - nowMinutes,
  }));
}

/** Разписание за спирка, групирано по часове. */
export function scheduleForStop(
  line: Line,
  stopId: string,
  dayType: DayType,
): { hour: string; times: string[] }[] {
  const offset = stopOffsetMinutes(line, stopId);
  const groups = new Map<string, string[]>();

  for (const departure of generateDepartures(line, dayType)) {
    const minutes = toMinutes(departure) + offset;
    const time = toTime(minutes);
    const hour = time.slice(0, 2);
    const bucket = groups.get(hour) ?? [];
    bucket.push(time.slice(3));
    groups.set(hour, bucket);
  }

  return [...groups.entries()].map(([hour, times]) => ({ hour, times }));
}

export function isWeekend(date: Date = new Date()): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}
