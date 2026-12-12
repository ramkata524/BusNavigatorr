/**
 * Тънка обвивка над localStorage с защита срещу недостъпно хранилище
 * (частен режим, изчистени данни, ограничения на браузъра).
 */
export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* хранилището е недостъпно — приложението продължава да работи в паметта */
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* игнорираме */
  }
}

export const STORAGE_KEYS = {
  city: 'busnavigator.city',
  favorites: 'busnavigator.favorites',
  userAlerts: 'busnavigator.userAlerts',
  settings: 'busnavigator.settings',
  recentSearches: 'busnavigator.recentSearches',
} as const;
