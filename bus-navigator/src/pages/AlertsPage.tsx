import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Ban,
  BusFront,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Plus,
  Route,
  Send,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CITIES, getCity } from '@/data/cities';
import { getLine, linesOfCity } from '@/data/lines';
import {
  ALERT_CATEGORY_LABEL,
  ALERT_CATEGORY_OPTIONS,
  ALERT_STATUS_LABEL,
} from '@/data/alerts';
import type { Alert, AlertCategory, AlertStatus, CityId } from '@/types';
import { formatDateTime, relativeTime } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LineBadge } from '@/components/ui/LineBadge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { SegmentedControl } from '@/components/ui/SegmentedControl';

const CATEGORY_ICON: Record<AlertCategory, React.ReactNode> = {
  delay: <Clock size={15} />,
  cancelled: <Ban size={15} />,
  'out-of-service': <BusFront size={15} />,
  'route-change': <Route size={15} />,
  'stop-closed': <MapPin size={15} />,
  other: <AlertCircle size={15} />,
};

const STATUS_TONE: Record<AlertStatus, 'warning' | 'success' | 'neutral'> = {
  unconfirmed: 'neutral',
  confirmed: 'warning',
  resolved: 'success',
};

type StatusFilter = 'active' | 'all' | AlertStatus;

export function AlertsPage() {
  const { cityId, alerts, showToast } = useApp();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [categoryFilter, setCategoryFilter] = useState<AlertCategory | 'all'>('all');
  const [formOpen, setFormOpen] = useState(false);

  const city = getCity(cityId);

  const cityAlerts = useMemo(
    () =>
      alerts
        .filter((alert) => alert.cityId === cityId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [alerts, cityId],
  );

  const filtered = useMemo(
    () =>
      cityAlerts.filter((alert) => {
        if (statusFilter === 'active' && alert.status === 'resolved') return false;
        if (statusFilter !== 'active' && statusFilter !== 'all' && alert.status !== statusFilter) {
          return false;
        }
        if (categoryFilter !== 'all' && alert.category !== categoryFilter) return false;
        return true;
      }),
    [cityAlerts, statusFilter, categoryFilter],
  );

  const counts = useMemo(
    () => ({
      active: cityAlerts.filter((alert) => alert.status !== 'resolved').length,
      confirmed: cityAlerts.filter((alert) => alert.status === 'confirmed').length,
      unconfirmed: cityAlerts.filter((alert) => alert.status === 'unconfirmed').length,
      resolved: cityAlerts.filter((alert) => alert.status === 'resolved').length,
    }),
    [cityAlerts],
  );

  return (
    <div className="px-4 pb-6 pt-4">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold tracking-tight text-ink">Проблеми и известия</h1>
          <p className="mt-0.5 text-[13px] text-muted">
            {counts.active} активни в {city.name}
          </p>
        </div>

        <Button size="sm" icon={<Plus size={15} />} onClick={() => setFormOpen(true)}>
          Подай сигнал
        </Button>
      </header>

      {/* Обобщение */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        <Card className="!p-2.5 text-center">
          <p className="text-lg font-extrabold leading-none text-amber-600 dark:text-amber-400">
            {counts.confirmed}
          </p>
          <p className="mt-1 text-[10px] font-medium text-muted">Потвърдени</p>
        </Card>
        <Card className="!p-2.5 text-center">
          <p className="text-lg font-extrabold leading-none text-slate-500 dark:text-slate-400">
            {counts.unconfirmed}
          </p>
          <p className="mt-1 text-[10px] font-medium text-muted">Непотвърдени</p>
        </Card>
        <Card className="!p-2.5 text-center">
          <p className="text-lg font-extrabold leading-none text-emerald-600 dark:text-emerald-400">
            {counts.resolved}
          </p>
          <p className="mt-1 text-[10px] font-medium text-muted">Разрешени</p>
        </Card>
      </div>

      {/* Филтри */}
      <SegmentedControl
        className="mb-2.5"
        size="sm"
        value={statusFilter}
        onChange={setStatusFilter}
        options={[
          { value: 'active', label: 'Активни' },
          { value: 'confirmed', label: 'Потвърдени' },
          { value: 'unconfirmed', label: 'Непотвърдени' },
          { value: 'all', label: 'Всички' },
        ]}
      />

      <div className="-mx-4 mb-4 flex gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar">
        <FilterChip
          active={categoryFilter === 'all'}
          onClick={() => setCategoryFilter('all')}
          label="Всички видове"
        />
        {ALERT_CATEGORY_OPTIONS.map((option) => (
          <FilterChip
            key={option.value}
            active={categoryFilter === option.value}
            onClick={() => setCategoryFilter(option.value)}
            label={option.label}
          />
        ))}
      </div>

      {/* Списък */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 size={22} />}
          title="Няма известия по този филтър"
          description="Опитайте с друг статус или вид проблем. Можете също да подадете сигнал за проблем, който сте забелязали."
          action={
            <Button size="sm" variant="secondary" onClick={() => setFormOpen(true)}>
              Подай сигнал
            </Button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((alert) => (
            <AlertCard key={alert.id} alert={alert} />
          ))}
        </div>
      )}

      <p className="mt-4 flex items-start gap-1.5 rounded-xl bg-surface2 px-3 py-2.5 text-[10px] leading-relaxed text-muted">
        <ShieldCheck size={12} className="mt-0.5 shrink-0" />
        Потребителските сигнали се показват със статус „Непотвърден“ и не представляват официално
        потвърдена информация.
      </p>

      {formOpen && (
        <ReportSheet
          onClose={() => setFormOpen(false)}
          onSubmitted={() => {
            setFormOpen(false);
            showToast('Сигналът е изпратен и очаква потвърждение');
          }}
        />
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors',
        active
          ? 'border-brand bg-brand text-white'
          : 'border-line bg-surface text-muted hover:text-ink',
      )}
    >
      {label}
    </button>
  );
}

function AlertCard({ alert }: { alert: Alert }) {
  const line = alert.lineId ? getLine(alert.lineId) : undefined;
  const city = getCity(alert.cityId);

  return (
    <Card className="!p-0 overflow-hidden">
      <div className="p-3.5">
        <div className="flex items-start gap-2.5">
          <span
            className={cn(
              'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
              alert.status === 'confirmed'
                ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
                : alert.status === 'resolved'
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-500/15 dark:text-slate-400',
            )}
          >
            {CATEGORY_ICON[alert.category]}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[13px] font-bold leading-snug text-ink">{alert.title}</h3>
              {line && <LineBadge line={line} size="sm" />}
            </div>

            <p className="mt-1 text-[11px] leading-relaxed text-muted">{alert.description}</p>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge tone={STATUS_TONE[alert.status]} dot>
                {ALERT_STATUS_LABEL[alert.status]}
              </Badge>
              <Badge tone="neutral">{ALERT_CATEGORY_LABEL[alert.category]}</Badge>
              {alert.source === 'user' && (
                <Badge tone="info">
                  <UserRound size={9} />
                  Потребителски
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-line bg-surface2/60 px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2 text-[10px] text-muted">
          <span className="flex items-center gap-1">
            <MapPin size={10} />
            {city.name}
          </span>
          <span>·</span>
          <span className="truncate">{formatDateTime(alert.createdAt)}</span>
        </div>
        <span className="shrink-0 text-[10px] font-medium text-muted">
          {relativeTime(alert.createdAt)}
        </span>
      </div>

      {line && (
        <Link
          to={`/lines/${line.id}`}
          className="flex items-center justify-between border-t border-line px-3.5 py-2 text-[11px] font-semibold text-brand hover:bg-surface2"
        >
          Виж линия {line.number}
          <ChevronDown size={13} className="-rotate-90" />
        </Link>
      )}
    </Card>
  );
}

function ReportSheet({
  onClose,
  onSubmitted,
}: {
  onClose: () => void;
  onSubmitted: () => void;
}) {
  const { cityId, addAlert } = useApp();
  const [formCity, setFormCity] = useState<CityId>(cityId);
  const [lineId, setLineId] = useState('');
  const [category, setCategory] = useState<AlertCategory>('delay');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const cityLines = useMemo(() => linesOfCity(formCity), [formCity]);
  const selectedLine = lineId ? getLine(lineId) : undefined;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!lineId) {
      setError('Моля, изберете автобусна линия.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Моля, опишете проблема с поне 10 символа.');
      return;
    }

    addAlert({
      title: `${ALERT_CATEGORY_LABEL[category]} на линия ${selectedLine?.number ?? ''}`.trim(),
      description: description.trim(),
      cityId: formCity,
      lineId,
      category,
    });

    onSubmitted();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="max-h-[92dvh] w-full max-w-lg animate-sheet-up overflow-y-auto rounded-t-3xl bg-surface scrollbar-thin">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface/95 px-4 py-3 backdrop-blur">
          <div>
            <h2 className="text-[15px] font-bold text-ink">Подай сигнал</h2>
            <p className="text-[11px] text-muted">Сигналът ще получи статус „Непотвърден“</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Затвори"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface2"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 px-4 py-4">
          <Field label="Град">
            <div className="relative">
              <select
                value={formCity}
                onChange={(event) => {
                  setFormCity(event.target.value as CityId);
                  setLineId('');
                }}
                className="h-11 w-full appearance-none rounded-xl border border-line bg-surface2 px-3 pr-9 text-sm font-medium text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/15"
              >
                {CITIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />
            </div>
          </Field>

          <Field label="Автобусна линия">
            <div className="relative">
              <select
                value={lineId}
                onChange={(event) => {
                  setLineId(event.target.value);
                  setError(null);
                }}
                className="h-11 w-full appearance-none rounded-xl border border-line bg-surface2 px-3 pr-9 text-sm font-medium text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/15"
              >
                <option value="">Изберете линия…</option>
                {cityLines.map((line) => (
                  <option key={line.id} value={line.id}>
                    Линия {line.number} — {line.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />
            </div>
          </Field>

          <Field label="Вид на проблема">
            <div className="grid grid-cols-2 gap-1.5">
              {ALERT_CATEGORY_OPTIONS.map((option) => {
                const active = category === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setCategory(option.value)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold transition-colors',
                      active
                        ? 'border-brand bg-brand-soft text-brand-ink dark:text-brand'
                        : 'border-line bg-surface text-muted hover:text-ink',
                    )}
                  >
                    <span className={active ? 'text-brand' : 'text-muted'}>
                      {CATEGORY_ICON[option.value]}
                    </span>
                    <span className="truncate">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Описание">
            <textarea
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setError(null);
              }}
              rows={4}
              maxLength={400}
              placeholder="Опишете какво забелязахте — например закъснение, отменен курс или затворена спирка…"
              className="w-full resize-none rounded-xl border border-line bg-surface2 px-3 py-2.5 text-sm leading-relaxed text-ink outline-none placeholder:text-muted focus:border-brand/50 focus:ring-2 focus:ring-brand/15"
            />
            <p className="mt-1 text-right text-[10px] text-muted">{description.length}/400</p>
          </Field>

          {error && (
            <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              <TriangleAlert size={12} className="shrink-0" />
              {error}
            </p>
          )}

          <div className="flex items-start gap-1.5 rounded-xl bg-surface2 px-3 py-2.5 text-[10px] leading-relaxed text-muted">
            <ShieldCheck size={12} className="mt-0.5 shrink-0" />
            Сигналът се запазва локално в устройството и не се изпраща към официална система.
          </div>

          <div className="flex gap-2 pb-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Отказ
            </Button>
            <Button type="submit" className="flex-1" icon={<Send size={15} />}>
              Изпрати сигнал
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
