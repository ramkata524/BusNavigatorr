import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  Alert,
  CityId,
  Favorites,
  SavedRoute,
  Settings,
  ThemeMode,
} from '@/types';
import { DEFAULT_CITY } from '@/data/cities';
import { DEMO_ALERTS } from '@/data/alerts';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/lib/storage';

const EMPTY_FAVORITES: Favorites = { lines: [], stops: [], routes: [] };

const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  language: 'bg',
  notifications: {
    favoriteLines: true,
    delays: true,
    routeChanges: true,
    sound: false,
  },
};

interface AppContextValue {
  cityId: CityId;
  setCityId: (id: CityId) => void;

  favorites: Favorites;
  isLineFavorite: (lineId: string) => boolean;
  toggleLineFavorite: (lineId: string) => void;
  isStopFavorite: (stopId: string) => boolean;
  toggleStopFavorite: (stopId: string) => void;
  addRouteFavorite: (route: Omit<SavedRoute, 'id' | 'createdAt'>) => void;
  removeRouteFavorite: (id: string) => void;

  alerts: Alert[];
  addAlert: (alert: Omit<Alert, 'id' | 'createdAt' | 'status' | 'source'>) => Alert;

  settings: Settings;
  setTheme: (theme: ThemeMode) => void;
  setNotification: (key: keyof Settings['notifications'], value: boolean) => void;

  toast: string | null;
  showToast: (message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function resolveTheme(theme: ThemeMode): 'light' | 'dark' {
  if (theme !== 'system') return theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [cityId, setCityIdState] = useState<CityId>(() =>
    readStorage<CityId>(STORAGE_KEYS.city, DEFAULT_CITY),
  );
  const [favorites, setFavorites] = useState<Favorites>(() =>
    readStorage<Favorites>(STORAGE_KEYS.favorites, EMPTY_FAVORITES),
  );
  const [userAlerts, setUserAlerts] = useState<Alert[]>(() =>
    readStorage<Alert[]>(STORAGE_KEYS.userAlerts, []),
  );
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<Settings>>(STORAGE_KEYS.settings, {}),
  }));
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.city, cityId);
  }, [cityId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.userAlerts, userAlerts);
  }, [userAlerts]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    const apply = () => {
      const resolved = resolveTheme(settings.theme);
      document.documentElement.classList.toggle('dark', resolved === 'dark');
      document.documentElement.style.colorScheme = resolved;
    };

    apply();

    if (settings.theme !== 'system') return;

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [settings.theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const setCityId = useCallback((id: CityId) => {
    setCityIdState(id);
  }, []);

  const isLineFavorite = useCallback(
    (lineId: string) => favorites.lines.includes(lineId),
    [favorites.lines],
  );

  const toggleLineFavorite = useCallback(
    (lineId: string) => {
      setFavorites((prev) => {
        const exists = prev.lines.includes(lineId);
        return {
          ...prev,
          lines: exists ? prev.lines.filter((id) => id !== lineId) : [...prev.lines, lineId],
        };
      });
    },
    [],
  );

  const isStopFavorite = useCallback(
    (stopId: string) => favorites.stops.includes(stopId),
    [favorites.stops],
  );

  const toggleStopFavorite = useCallback((stopId: string) => {
    setFavorites((prev) => {
      const exists = prev.stops.includes(stopId);
      return {
        ...prev,
        stops: exists ? prev.stops.filter((id) => id !== stopId) : [...prev.stops, stopId],
      };
    });
  }, []);

  const addRouteFavorite = useCallback((route: Omit<SavedRoute, 'id' | 'createdAt'>) => {
    setFavorites((prev) => {
      const duplicate = prev.routes.some(
        (item) =>
          item.cityId === route.cityId &&
          item.fromStopId === route.fromStopId &&
          item.toStopId === route.toStopId,
      );
      if (duplicate) return prev;

      return {
        ...prev,
        routes: [
          {
            ...route,
            id: `route-${Date.now()}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.routes,
        ],
      };
    });
  }, []);

  const removeRouteFavorite = useCallback((id: string) => {
    setFavorites((prev) => ({ ...prev, routes: prev.routes.filter((route) => route.id !== id) }));
  }, []);

  const addAlert = useCallback(
    (alert: Omit<Alert, 'id' | 'createdAt' | 'status' | 'source'>) => {
      const created: Alert = {
        ...alert,
        id: `user-alert-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'unconfirmed',
        source: 'user',
        author: 'Потребителски сигнал',
      };

      setUserAlerts((prev) => [created, ...prev]);
      return created;
    },
    [],
  );

  const setTheme = useCallback((theme: ThemeMode) => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const setNotification = useCallback(
    (key: keyof Settings['notifications'], value: boolean) => {
      setSettings((prev) => ({
        ...prev,
        notifications: { ...prev.notifications, [key]: value },
      }));
    },
    [],
  );

  const alerts = useMemo(() => [...userAlerts, ...DEMO_ALERTS], [userAlerts]);

  const value = useMemo<AppContextValue>(
    () => ({
      cityId,
      setCityId,
      favorites,
      isLineFavorite,
      toggleLineFavorite,
      isStopFavorite,
      toggleStopFavorite,
      addRouteFavorite,
      removeRouteFavorite,
      alerts,
      addAlert,
      settings,
      setTheme,
      setNotification,
      toast,
      showToast,
    }),
    [
      cityId,
      setCityId,
      favorites,
      isLineFavorite,
      toggleLineFavorite,
      isStopFavorite,
      toggleStopFavorite,
      addRouteFavorite,
      removeRouteFavorite,
      alerts,
      addAlert,
      settings,
      setTheme,
      setNotification,
      toast,
      showToast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp трябва да се използва в рамките на AppProvider');
  return context;
}
