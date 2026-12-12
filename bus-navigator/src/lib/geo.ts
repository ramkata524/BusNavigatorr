import type { LatLng } from '@/types';

const EARTH_RADIUS_KM = 6371;

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function bearing(a: LatLng, b: LatLng): number {
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function interpolate(a: LatLng, b: LatLng, t: number): LatLng {
  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lng: a.lng + (b.lng - a.lng) * t,
  };
}

function catmullRom(p0: LatLng, p1: LatLng, p2: LatLng, p3: LatLng, t: number): LatLng {
  const t2 = t * t;
  const t3 = t2 * t;

  const axis = (a: number, b: number, c: number, d: number) =>
    0.5 *
    (2 * b +
      (-a + c) * t +
      (2 * a - 5 * b + 4 * c - d) * t2 +
      (-a + 3 * b - 3 * c + d) * t3);

  return {
    lat: axis(p0.lat, p1.lat, p2.lat, p3.lat),
    lng: axis(p0.lng, p1.lng, p2.lng, p3.lng),
  };
}

/**
 * Изглажда полилиния през спирките, за да изглежда маршрутът като улица,
 * а не като поредица от прави отсечки.
 */
export function smoothPath(points: LatLng[], samplesPerSegment = 10): LatLng[] {
  if (points.length < 2) return [...points];
  if (points.length === 2) return [...points];

  const result: LatLng[] = [points[0]];

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? points[i + 1];

    for (let s = 1; s <= samplesPerSegment; s += 1) {
      result.push(catmullRom(p0, p1, p2, p3, s / samplesPerSegment));
    }
  }

  return result;
}

export interface MeasuredPath {
  points: LatLng[];
  cumulative: number[];
  totalKm: number;
}

export function measurePath(points: LatLng[]): MeasuredPath {
  const cumulative: number[] = [0];
  let total = 0;

  for (let i = 1; i < points.length; i += 1) {
    total += haversineKm(points[i - 1], points[i]);
    cumulative.push(total);
  }

  return { points, cumulative, totalKm: total };
}

export interface PathPoint {
  position: LatLng;
  bearing: number;
  index: number;
}

/** Позиция на дадено разстояние (в км) по измерен път. */
export function pointAtDistance(path: MeasuredPath, distanceKm: number): PathPoint {
  const { points, cumulative, totalKm } = path;

  if (points.length === 0) {
    return { position: { lat: 0, lng: 0 }, bearing: 0, index: 0 };
  }
  if (points.length === 1 || totalKm === 0) {
    return { position: points[0], bearing: 0, index: 0 };
  }

  const target = Math.min(Math.max(distanceKm, 0), totalKm);

  let lo = 0;
  let hi = cumulative.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (cumulative[mid] <= target) lo = mid;
    else hi = mid;
  }

  const segmentLength = cumulative[hi] - cumulative[lo];
  const t = segmentLength === 0 ? 0 : (target - cumulative[lo]) / segmentLength;
  const a = points[lo];
  const b = points[hi];

  return {
    position: interpolate(a, b, t),
    bearing: bearing(a, b),
    index: lo,
  };
}

/** Най-близката точка от пътя до дадена координата (за „къде съм“). */
export function nearestPointOnPath(path: MeasuredPath, target: LatLng): PathPoint {
  let best: PathPoint = { position: path.points[0], bearing: 0, index: 0 };
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let i = 0; i < path.points.length; i += 1) {
    const d = haversineKm(path.points[i], target);
    if (d < bestDistance) {
      bestDistance = d;
      best = {
        position: path.points[i],
        bearing: i < path.points.length - 1 ? bearing(path.points[i], path.points[i + 1]) : 0,
        index: i,
      };
    }
  }

  return best;
}

export function boundsOf(points: LatLng[]): [[number, number], [number, number]] | null {
  if (points.length === 0) return null;

  let minLat = points[0].lat;
  let maxLat = points[0].lat;
  let minLng = points[0].lng;
  let maxLng = points[0].lng;

  for (const p of points) {
    minLat = Math.min(minLat, p.lat);
    maxLat = Math.max(maxLat, p.lat);
    minLng = Math.min(minLng, p.lng);
    maxLng = Math.max(maxLng, p.lng);
  }

  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ];
}
