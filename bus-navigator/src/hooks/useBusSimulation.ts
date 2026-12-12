import { useEffect, useMemo, useRef, useState } from 'react';
import type { CityId, Line, SimulatedBus } from '@/types';
import { LINES, linesOfCity } from '@/data/lines';
import {
  advanceBus,
  createAllBuses,
  createBusesForLine,
  toSimulatedBus,
  type BusState,
} from '@/lib/simulation';

const TICK_MS = 1000;

/**
 * Симулация на движението на автобусите.
 * Позициите са изцяло измислени и се изчисляват локално в браузъра —
 * не се използват реални GPS данни.
 */
export function useBusSimulation(cityId: CityId, lineIds?: string[]) {
  const [buses, setBuses] = useState<SimulatedBus[]>([]);
  const stateRef = useRef<BusState[]>([]);
  const lastTickRef = useRef<number>(Date.now());

  const activeLines = useMemo<Line[]>(() => {
    if (!lineIds || lineIds.length === 0) return linesOfCity(cityId);
    return LINES.filter((line) => lineIds.includes(line.id));
  }, [cityId, lineIds]);

  const lineKey = activeLines.map((line) => line.id).join('|');

  useEffect(() => {
    stateRef.current = activeLines.flatMap((line) => createBusesForLine(line));
    lastTickRef.current = Date.now();

    const publish = () => {
      const now = Date.now();
      const deltaSeconds = Math.min(5, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;

      stateRef.current = stateRef.current.map((bus) => {
        const line = LINES.find((item) => item.id === bus.lineId);
        return line ? advanceBus(bus, line, deltaSeconds) : bus;
      });

      setBuses(
        stateRef.current.flatMap((bus) => {
          const line = LINES.find((item) => item.id === bus.lineId);
          return line ? [toSimulatedBus(bus, line, now)] : [];
        }),
      );
    };

    publish();
    const timer = window.setInterval(publish, TICK_MS);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineKey]);

  return buses;
}

/** Всички симулирани автобуси в приложението (за начален екран и статистика). */
export function useAllBuses() {
  const [buses, setBuses] = useState<SimulatedBus[]>([]);
  const stateRef = useRef<BusState[]>(createAllBuses());
  const lastTickRef = useRef<number>(Date.now());

  useEffect(() => {
    const publish = () => {
      const now = Date.now();
      const deltaSeconds = Math.min(5, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;

      stateRef.current = stateRef.current.map((bus) => {
        const line = LINES.find((item) => item.id === bus.lineId);
        return line ? advanceBus(bus, line, deltaSeconds) : bus;
      });

      setBuses(
        stateRef.current.flatMap((bus) => {
          const line = LINES.find((item) => item.id === bus.lineId);
          return line ? [toSimulatedBus(bus, line, now)] : [];
        }),
      );
    };

    publish();
    const timer = window.setInterval(publish, TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  return buses;
}
