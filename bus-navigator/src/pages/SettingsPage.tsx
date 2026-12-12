import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronRight,
  Database,
  Globe,
  Info,
  Languages,
  Moon,
  Palette,
  Server,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CITIES } from '@/data/cities';
import { LINES } from '@/data/lines';
import { STOPS } from '@/data/stops';
import { cn } from '@/lib/cn';
import { Card, SectionHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { Logo } from '@/components/ui/Logo';
import { removeStorage, STORAGE_KEYS } from '@/lib/storage';
import type { ThemeMode } from '@/types';

const APP_VERSION = '1.0.0';
const BUILD = 'прототип';

const THEMES: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { value: 'light', label: 'Светла', icon: <Sun size={15} /> },
  { value: 'dark', label: 'Тъмна', icon: <Moon size={15} /> },
  { value: 'system', label: 'Системна', icon: <Smartphone size={15} /> },
];

export function SettingsPage() {
  const { settings, setTheme, setNotification, showToast, favorites } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleReset = () => {
    removeStorage(STORAGE_KEYS.favorites);
    removeStorage(STORAGE_KEYS.userAlerts);
    removeStorage(STORAGE_KEYS.recentSearches);
    setConfirmReset(false);
    showToast('Локалните данни са изчистени');
    window.setTimeout(() => window.location.reload(), 700);
  };

  return (
    <div className="px-4 pb-6 pt-4">
      <header className="mb-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Профил и настройки</h1>
        <p className="mt-0.5 text-[13px] text-muted">Персонализирайте приложението</p>
      </header>

      {/* Профил */}
      <Card className="mb-4 bg-gradient-to-br from-brand to-sky-600 !border-transparent text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
            <Logo size="md" className="!bg-transparent !shadow-none" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold">Бус Навигатор</p>
            <p className="text-[11px] text-white/80">Демонстрационен профил</p>
          </div>
          <Badge className="!bg-white/20 !text-white">НОИТ</Badge>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-white/15 px-2 py-1.5 text-center">
            <p className="text-sm font-extrabold leading-none">{favorites.lines.length}</p>
            <p className="mt-0.5 text-[9px] text-white/80">любими линии</p>
          </div>
          <div className="rounded-xl bg-white/15 px-2 py-1.5 text-center">
            <p className="text-sm font-extrabold leading-none">{favorites.stops.length}</p>
            <p className="mt-0.5 text-[9px] text-white/80">любими спирки</p>
          </div>
          <div className="rounded-xl bg-white/15 px-2 py-1.5 text-center">
            <p className="text-sm font-extrabold leading-none">{favorites.routes.length}</p>
            <p className="mt-0.5 text-[9px] text-white/80">маршрута</p>
          </div>
        </div>
      </Card>

      {/* Тема */}
      <section className="mb-4">
        <SectionHeader title="Тема на интерфейса" subtitle="Светла, тъмна или според системата" />
        <Card className="!p-2">
          <div className="grid grid-cols-3 gap-1.5">
            {THEMES.map((theme) => {
              const active = settings.theme === theme.value;
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => setTheme(theme.value)}
                  aria-pressed={active}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 transition-colors',
                    active
                      ? 'border-brand bg-brand-soft text-brand-ink dark:text-brand'
                      : 'border-line bg-surface text-muted hover:text-ink',
                  )}
                >
                  {theme.icon}
                  <span className="text-[11px] font-semibold">{theme.label}</span>
                  {active && <Check size={11} />}
                </button>
              );
            })}
          </div>
        </Card>
      </section>

      {/* Език */}
      <section className="mb-4">
        <SectionHeader title="Език" subtitle="Език на интерфейса" />
        <Card className="!p-0 overflow-hidden">
          <div className="flex items-center gap-3 px-3.5 py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface2 text-muted">
              <Languages size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-ink">Български</p>
              <p className="text-[10px] text-muted">Език по подразбиране</p>
            </div>
            <Badge tone="brand">
              <Check size={10} />
              Активен
            </Badge>
          </div>
          <div className="flex items-center gap-3 border-t border-line px-3.5 py-3 opacity-60">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface2 text-muted">
              <Globe size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-ink">English</p>
              <p className="text-[10px] text-muted">Очаква се в следваща версия</p>
            </div>
            <Badge tone="neutral">Скоро</Badge>
          </div>
        </Card>
      </section>

      {/* Известия */}
      <section className="mb-4">
        <SectionHeader title="Известия" subtitle="Управление на известията" />
        <Card className="!p-0 overflow-hidden">
          <div className="divide-y divide-line px-3.5">
            <Toggle
              label="Любими линии"
              description="Известия за промени по запазените линии"
              checked={settings.notifications.favoriteLines}
              onChange={(value) => setNotification('favoriteLines', value)}
            />
            <Toggle
              label="Закъснения"
              description="Сигнали при закъснения над 10 минути"
              checked={settings.notifications.delays}
              onChange={(value) => setNotification('delays', value)}
            />
            <Toggle
              label="Промени в маршрути"
              description="Обходни маршрути и затворени спирки"
              checked={settings.notifications.routeChanges}
              onChange={(value) => setNotification('routeChanges', value)}
            />
            <Toggle
              label="Звук"
              description="Звуков сигнал при ново известие"
              checked={settings.notifications.sound}
              onChange={(value) => setNotification('sound', value)}
            />
          </div>
        </Card>

        <p className="mt-2 flex items-start gap-1.5 px-1 text-[10px] leading-relaxed text-muted">
          <Bell size={11} className="mt-0.5 shrink-0" />
          Настройките се запазват локално. Прототипът не изпраща push известия.
        </p>
      </section>

      {/* Данни */}
      <section className="mb-4">
        <SectionHeader title="Данни в приложението" subtitle="Демонстрационен набор" />
        <Card className="!p-0 overflow-hidden">
          <div className="divide-y divide-line">
            <DataRow
              icon={<Database size={14} />}
              label="Градове"
              value={String(CITIES.length)}
            />
            <DataRow icon={<Palette size={14} />} label="Линии" value={String(LINES.length)} />
            <DataRow icon={<Info size={14} />} label="Спирки" value={String(STOPS.length)} />
            <DataRow
              icon={<Server size={14} />}
              label="Източник на данни"
              value="Локални демо данни"
            />
          </div>
        </Card>
      </section>

      {/* За приложението */}
      <section className="mb-4">
        <SectionHeader title="За приложението" />
        <Card className="!p-0 overflow-hidden">
          <div className="divide-y divide-line">
            <div className="flex items-center gap-3 px-3.5 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface2 text-muted">
                <Info size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-ink">Версия</p>
                <p className="text-[10px] text-muted">
                  {APP_VERSION} · {BUILD}
                </p>
              </div>
              <Badge tone="neutral">v{APP_VERSION}</Badge>
            </div>

            <div className="flex items-center gap-3 px-3.5 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface2 text-muted">
                <ShieldCheck size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-ink">Проект за НОИТ</p>
                <p className="text-[10px] leading-relaxed text-muted">
                  Национална олимпиада по информационни технологии
                </p>
              </div>
            </div>

            <div className="px-3.5 py-3">
              <p className="text-[11px] leading-relaxed text-muted">
                „Бус Навигатор“ е демонстрационен прототип на мобилно приложение за градски
                транспорт. Всички линии, спирки, разписания и позиции на автобуси са примерни и не
                представляват официална информация. Приложението не е свързано с транспортните
                оператори.
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* Техническа информация */}
      <section className="mb-4">
        <SectionHeader title="Технологии" subtitle="Основа на прототипа" />
        <Card>
          <div className="flex flex-wrap gap-1.5">
            {['React', 'TypeScript', 'Tailwind CSS', 'Leaflet', 'OpenStreetMap', 'LocalStorage'].map(
              (tech) => (
                <Badge key={tech} tone="neutral">
                  {tech}
                </Badge>
              ),
            )}
          </div>
          <p className="mt-2.5 text-[10px] leading-relaxed text-muted">
            Структурата е подготвена за свързване с FastAPI сървър и SQLite/PostgreSQL база данни.
          </p>
        </Card>
      </section>

      {/* Изчистване */}
      <section>
        <SectionHeader title="Локални данни" subtitle="Любими, сигнали и настройки" />
        <Card className="!p-0 overflow-hidden">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-surface2"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-500 dark:bg-rose-500/15">
                <Trash2 size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-ink">Изчисти локалните данни</p>
                <p className="text-[10px] text-muted">Премахва любими и подадени сигнали</p>
              </div>
              <ChevronRight size={15} className="shrink-0 text-muted" />
            </button>
          ) : (
            <div className="p-3.5">
              <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-rose-600 dark:text-rose-400">
                <TriangleAlert size={13} className="mt-0.5 shrink-0" />
                Сигурни ли сте? Всички запазени любими и подадени сигнали ще бъдат изтрити от това
                устройство.
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setConfirmReset(false)}
                >
                  Отказ
                </Button>
                <Button size="sm" variant="danger" className="flex-1" onClick={handleReset}>
                  Изчисти
                </Button>
              </div>
            </div>
          )}
        </Card>
      </section>

      <div className="mt-5 flex flex-col items-center gap-1.5">
        <Logo size="sm" />
        <p className="text-[10px] text-muted">Бус Навигатор · v{APP_VERSION}</p>
        <Link to="/" className="text-[10px] font-semibold text-brand">
          Обратно към началото
        </Link>
      </div>
    </div>
  );
}

function DataRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 px-3.5 py-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface2 text-muted">
        {icon}
      </span>
      <p className="flex-1 text-[12px] text-muted">{label}</p>
      <p className="text-[12px] font-semibold text-ink">{value}</p>
    </div>
  );
}
