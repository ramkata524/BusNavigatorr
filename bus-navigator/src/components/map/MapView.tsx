import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { LatLng } from '@/types';
import { cn } from '@/lib/cn';

export interface MapMarker {
  id: string;
  position: LatLng;
  html: string;
  className?: string;
  zIndex?: number;
  onClick?: () => void;
}

export interface MapPolyline {
  id: string;
  points: LatLng[];
  color: string;
  weight?: number;
  opacity?: number;
  dashed?: boolean;
}

interface MapViewProps {
  center: LatLng;
  zoom: number;
  markers?: MapMarker[];
  polylines?: MapPolyline[];
  fitPoints?: LatLng[];
  className?: string;
  interactive?: boolean;
  onMapClick?: () => void;
  dark?: boolean;
}

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';

export function MapView({
  center,
  zoom,
  markers = [],
  polylines = [],
  fitPoints,
  className,
  interactive = true,
  onMapClick,
  dark,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const lineLayerRef = useRef<L.LayerGroup | null>(null);
  const markerCacheRef = useRef<Map<string, L.Marker>>(new Map());
  const onMapClickRef = useRef(onMapClick);
  const fitKeyRef = useRef('');

  onMapClickRef.current = onMapClick;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      touchZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      attributionControl: true,
    });

    L.tileLayer(TILE_URL, {
      attribution: ATTRIBUTION,
      maxZoom: 19,
      minZoom: 3,
    }).addTo(map);

    markerLayerRef.current = L.layerGroup().addTo(map);
    lineLayerRef.current = L.layerGroup().addTo(map);

    map.on('click', () => onMapClickRef.current?.());

    mapRef.current = map;

    // Leaflet изисква преизчисляване на размера след монтиране в контейнер.
    const resize = () => map.invalidateSize();
    const timer = window.setTimeout(resize, 120);
    const observer = new ResizeObserver(resize);
    observer.observe(containerRef.current);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      markerLayerRef.current = null;
      lineLayerRef.current = null;
      markerCacheRef.current.clear();
    };
    // Картата се създава еднократно; следващите промени се прилагат по-долу.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([center.lat, center.lng], zoom, { animate: true });
  }, [center.lat, center.lng, zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fitPoints || fitPoints.length === 0) return;

    const key = fitPoints.map((p) => `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`).join('|');
    if (key === fitKeyRef.current) return;
    fitKeyRef.current = key;

    const bounds = L.latLngBounds(fitPoints.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15, animate: true });
  }, [fitPoints]);

  useEffect(() => {
    const layer = lineLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    for (const polyline of polylines) {
      if (polyline.points.length < 2) continue;

      L.polyline(
        polyline.points.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: polyline.color,
          weight: polyline.weight ?? 4,
          opacity: polyline.opacity ?? 0.9,
          lineCap: 'round',
          lineJoin: 'round',
          dashArray: polyline.dashed ? '6 8' : undefined,
        },
      ).addTo(layer);
    }
  }, [polylines]);

  useEffect(() => {
    const layer = markerLayerRef.current;
    if (!layer) return;

    const cache = markerCacheRef.current;
    const nextIds = new Set(markers.map((marker) => marker.id));

    for (const [id, marker] of cache) {
      if (!nextIds.has(id)) {
        layer.removeLayer(marker);
        cache.delete(id);
      }
    }

    for (const marker of markers) {
      const existing = cache.get(marker.id);

      if (existing) {
        existing.setLatLng([marker.position.lat, marker.position.lng]);
        if (marker.zIndex !== undefined) existing.setZIndexOffset(marker.zIndex);
        const element = existing.getElement();
        if (element && marker.className !== undefined) {
          element.className = marker.className;
        }
        continue;
      }

      const icon = L.divIcon({
        html: marker.html,
        className: marker.className ?? '',
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      const created = L.marker([marker.position.lat, marker.position.lng], {
        icon,
        zIndexOffset: marker.zIndex ?? 0,
        keyboard: false,
      });

      if (marker.onClick) created.on('click', marker.onClick);

      created.addTo(layer);
      cache.set(marker.id, created);
    }
  }, [markers]);

  return (
    <div
      ref={containerRef}
      className={cn('h-full w-full', dark && 'map-dark', className)}
      role="application"
      aria-label="Интерактивна карта на градския транспорт"
    />
  );
}
