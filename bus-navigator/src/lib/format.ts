const BG_MONTHS = [
  'януари',
  'февруари',
  'март',
  'април',
  'май',
  'юни',
  'юли',
  'август',
  'септември',
  'октомври',
  'ноември',
  'декември',
];

const BG_MONTHS_SHORT = [
  'ян.',
  'февр.',
  'март',
  'апр.',
  'май',
  'юни',
  'юли',
  'авг.',
  'септ.',
  'окт.',
  'ноем.',
  'дек.',
];

const BG_WEEKDAYS = [
  'неделя',
  'понеделник',
  'вторник',
  'сряда',
  'четвъртък',
  'петък',
  'събота',
];

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${BG_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)}, ${formatTime(iso)} ч.`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${BG_MONTHS_SHORT[d.getMonth()]}`;
}

export function formatWeekday(iso: string): string {
  return BG_WEEKDAYS[new Date(iso).getDay()];
}

/** „преди 5 мин.“, „преди 2 ч.“, „вчера“ */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const diffMs = now - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60000);

  if (minutes < 1) return 'току-що';
  if (minutes < 60) return `преди ${minutes} мин.`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `преди ${hours} ч.`;

  const days = Math.round(hours / 24);
  if (days === 1) return 'вчера';
  if (days < 7) return `преди ${days} дни`;

  return formatShortDate(iso);
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} мин.`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} ч.` : `${h} ч. ${m} мин.`;
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} м`;
  return `${km.toFixed(1).replace('.', ',')} км`;
}

export function formatPrice(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} лв.`;
}

export function greeting(date: Date = new Date()): string {
  const h = date.getHours();
  if (h < 5) return 'Добър вечер';
  if (h < 12) return 'Добро утро';
  if (h < 18) return 'Добър ден';
  return 'Добър вечер';
}

export function clockNow(date: Date = new Date()): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** Връща „днес“ / „утре“ / дата за даден ISO низ. */
export function dayLabel(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);

  if (diffDays === 0) return 'днес';
  if (diffDays === -1) return 'вчера';
  if (diffDays === 1) return 'утре';
  return formatShortDate(iso);
}

export function pluralBg(count: number, one: string, many: string): string {
  return count === 1 ? one : many;
}
