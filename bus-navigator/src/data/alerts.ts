import type { Alert, AlertCategory, AlertStatus } from '@/types';

export const ALERT_CATEGORY_LABEL: Record<AlertCategory, string> = {
  delay: 'Закъснение',
  cancelled: 'Отменен курс',
  'out-of-service': 'Извън движение',
  'route-change': 'Промяна в маршрут',
  'stop-closed': 'Затворена спирка',
  other: 'Друго',
};

export const ALERT_STATUS_LABEL: Record<AlertStatus, string> = {
  unconfirmed: 'Непотвърден',
  confirmed: 'Потвърден',
  resolved: 'Разрешен',
};

export const ALERT_CATEGORY_OPTIONS: { value: AlertCategory; label: string }[] = (
  Object.keys(ALERT_CATEGORY_LABEL) as AlertCategory[]
).map((value) => ({ value, label: ALERT_CATEGORY_LABEL[value] }));

const now = Date.now();
const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString();
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();
const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();

/**
 * Демонстрационни известия. Част от тях са с източник „official“ и служат
 * само за илюстрация на интерфейса — приложението не е свързано с
 * официални транспортни системи.
 */
export const DEMO_ALERTS: Alert[] = [
  {
    id: 'alert-1',
    title: 'Закъснение на линия 1 до 15 минути',
    description:
      'Поради засилен трафик по бул. „Независимост“ курсовете се движат с до 15 минути закъснение. Очаква се нормализиране на графика.',
    cityId: 'dobrich',
    lineId: 'dobrich-1',
    category: 'delay',
    status: 'confirmed',
    createdAt: minutesAgo(24),
    source: 'official',
  },
  {
    id: 'alert-2',
    title: 'Временна промяна в маршрута на линия 2',
    description:
      'Заради ремонт на ул. „Отец Паисий“ линия 2 се движи по обходен маршрут през ул. „Добруджа“. Спирките „ТЕЦ“ и „Отец Паисий“ временно не се обслужват.',
    cityId: 'dobrich',
    lineId: 'dobrich-2',
    category: 'route-change',
    status: 'confirmed',
    createdAt: hoursAgo(3),
    source: 'official',
  },
  {
    id: 'alert-3',
    title: 'Отменен курс на линия 4 в 18:30',
    description:
      'Курсът в 18:30 от кв. Строител към кв. Изгрев е отменен поради техническа неизправност на превозното средство.',
    cityId: 'dobrich',
    lineId: 'dobrich-4',
    category: 'cancelled',
    status: 'confirmed',
    createdAt: hoursAgo(5),
    source: 'official',
  },
  {
    id: 'alert-4',
    title: 'Спирка „Добрич Мол“ временно затворена',
    description:
      'Спирката е изместена с 80 метра напред по посока на движението заради строителни дейности. Моля, използвайте временната спирка.',
    cityId: 'dobrich',
    lineId: 'dobrich-1',
    category: 'stop-closed',
    status: 'confirmed',
    createdAt: hoursAgo(9),
    source: 'official',
  },
  {
    id: 'alert-5',
    title: 'Автобус извън движение на линия 5',
    description:
      'Едно превозно средство е изтеглено от маршрута за профилактика. Интервалът на движение е увеличен с 5 минути.',
    cityId: 'dobrich',
    lineId: 'dobrich-5',
    category: 'out-of-service',
    status: 'unconfirmed',
    createdAt: hoursAgo(11),
    source: 'user',
    author: 'Потребителски сигнал',
  },
  {
    id: 'alert-6',
    title: 'Възстановено движение по линия 3',
    description:
      'Ремонтните дейности по маршрута приключиха. Линия 3 се движи по обичайния си маршрут.',
    cityId: 'dobrich',
    lineId: 'dobrich-3',
    category: 'route-change',
    status: 'resolved',
    createdAt: daysAgo(2),
    source: 'official',
  },
  {
    id: 'alert-7',
    title: 'Закъснение на линия 2 в посока кв. Младост',
    description:
      'Заради инцидент на бул. „Витоша“ курсовете се движат с 10–20 минути закъснение.',
    cityId: 'sofia',
    lineId: 'sofia-2',
    category: 'delay',
    status: 'confirmed',
    createdAt: minutesAgo(41),
    source: 'official',
  },
  {
    id: 'alert-8',
    title: 'Ремонт на бул. „Витоша“ — обходен маршрут',
    description:
      'Линии 2 и 5 се движат по обходен маршрут през ул. „Граф Игнатиев“. Очаква се промяната да продължи до края на седмицата.',
    cityId: 'sofia',
    lineId: 'sofia-5',
    category: 'route-change',
    status: 'confirmed',
    createdAt: hoursAgo(6),
    source: 'official',
  },
  {
    id: 'alert-9',
    title: 'Затворена спирка „Орлов мост“',
    description:
      'Спирката е временно преместена на 120 метра по посока на движението заради ремонт на трамвайните релси.',
    cityId: 'sofia',
    lineId: 'sofia-1',
    category: 'stop-closed',
    status: 'confirmed',
    createdAt: hoursAgo(14),
    source: 'official',
  },
  {
    id: 'alert-10',
    title: 'Отменени курсове на линия 6',
    description:
      'Поради недостиг на водачи са отменени два курса в следобедните часове. Проверете разписанието преди пътуване.',
    cityId: 'sofia',
    lineId: 'sofia-6',
    category: 'cancelled',
    status: 'unconfirmed',
    createdAt: hoursAgo(20),
    source: 'user',
    author: 'Потребителски сигнал',
  },
  {
    id: 'alert-11',
    title: 'Закъснение на линия 3 към летището',
    description:
      'Заради проверка на пътници на летището автобусите се задържат допълнително 5–10 минути.',
    cityId: 'varna',
    lineId: 'varna-3',
    category: 'delay',
    status: 'confirmed',
    createdAt: minutesAgo(18),
    source: 'official',
  },
  {
    id: 'alert-12',
    title: 'Временна спирка „Приморски парк“',
    description:
      'Спирката е преместена с 50 метра заради подготовка на събитие в парка.',
    cityId: 'varna',
    lineId: 'varna-1',
    category: 'stop-closed',
    status: 'confirmed',
    createdAt: hoursAgo(8),
    source: 'official',
  },
  {
    id: 'alert-13',
    title: 'Автобус извън движение на линия 5',
    description:
      'Едно превозно средство е спряно за проверка. Интервалът на линия 5 е увеличен до 35 минути.',
    cityId: 'varna',
    lineId: 'varna-5',
    category: 'out-of-service',
    status: 'unconfirmed',
    createdAt: hoursAgo(13),
    source: 'user',
    author: 'Потребителски сигнал',
  },
  {
    id: 'alert-14',
    title: 'Ремонт на мост „Марица“',
    description:
      'Линии 2 и 4 се движат с ограничение на скоростта през моста. Възможно е закъснение до 10 минути.',
    cityId: 'plovdiv',
    lineId: 'plovdiv-2',
    category: 'route-change',
    status: 'confirmed',
    createdAt: hoursAgo(4),
    source: 'official',
  },
  {
    id: 'alert-15',
    title: 'Закъснение на линия 1',
    description: 'Заради натоварване в центъра курсовете се движат с 5–10 минути закъснение.',
    cityId: 'plovdiv',
    lineId: 'plovdiv-1',
    category: 'delay',
    status: 'confirmed',
    createdAt: minutesAgo(52),
    source: 'official',
  },
  {
    id: 'alert-16',
    title: 'Затворена спирка „Морска гара“',
    description:
      'Спирката не се обслужва заради ремонт на настилката. Използвайте спирка „пл. „Тройката““.',
    cityId: 'burgas',
    lineId: 'burgas-1',
    category: 'stop-closed',
    status: 'confirmed',
    createdAt: hoursAgo(7),
    source: 'official',
  },
  {
    id: 'alert-17',
    title: 'Отменен курс на линия 4 в 20:10',
    description: 'Курсът от кв. Славейков към кв. Крайморие е отменен поради техническа причина.',
    cityId: 'burgas',
    lineId: 'burgas-4',
    category: 'cancelled',
    status: 'confirmed',
    createdAt: hoursAgo(16),
    source: 'official',
  },
  {
    id: 'alert-18',
    title: 'Закъснение на линия 2',
    description: 'Заради ремонт на ул. „Сторгозия“ курсовете се движат с до 12 минути закъснение.',
    cityId: 'pleven',
    lineId: 'pleven-2',
    category: 'delay',
    status: 'confirmed',
    createdAt: minutesAgo(33),
    source: 'official',
  },
  {
    id: 'alert-19',
    title: 'Възстановено движение на линия 3',
    description: 'Ремонтът на парк „Кайлъка“ приключи. Линия 3 се движи по обичайния маршрут.',
    cityId: 'pleven',
    lineId: 'pleven-3',
    category: 'route-change',
    status: 'resolved',
    createdAt: daysAgo(3),
    source: 'official',
  },
  {
    id: 'alert-20',
    title: 'Закъснение на линия 1',
    description: 'Курсовете се движат с 5–8 минути закъснение заради натоварен трафик.',
    cityId: 'sliven',
    lineId: 'sliven-1',
    category: 'delay',
    status: 'confirmed',
    createdAt: minutesAgo(47),
    source: 'official',
  },
  {
    id: 'alert-21',
    title: 'Автобус извън движение на линия 2',
    description: 'Едно превозно средство е изтеглено за ремонт. Интервалът е увеличен с 10 минути.',
    cityId: 'sliven',
    lineId: 'sliven-2',
    category: 'out-of-service',
    status: 'unconfirmed',
    createdAt: hoursAgo(10),
    source: 'user',
    author: 'Потребителски сигнал',
  },
  {
    id: 'alert-22',
    title: 'Закъснение на линия 3',
    description: 'Заради ремонт в Индустриална зона курсовете се движат с до 10 минути закъснение.',
    cityId: 'yambol',
    lineId: 'yambol-3',
    category: 'delay',
    status: 'confirmed',
    createdAt: minutesAgo(29),
    source: 'official',
  },
  {
    id: 'alert-23',
    title: 'Затворена спирка „Боровец“',
    description: 'Спирката е временно преместена заради подмяна на осветлението в парка.',
    cityId: 'yambol',
    lineId: 'yambol-2',
    category: 'stop-closed',
    status: 'confirmed',
    createdAt: hoursAgo(12),
    source: 'official',
  },
];
