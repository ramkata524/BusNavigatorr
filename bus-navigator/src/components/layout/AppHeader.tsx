import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, MapPin, Search, X } from 'lucide-react';
import { CITIES, getCity } from '@/data/cities';
import { LINES } from '@/data/lines';
import { STOPS } from '@/data/stops';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/cn';
import { LineBadge } from '@/components/ui/LineBadge';

export function AppHeader() {
  const { cityId, setCityId } = useApp();
  const [cityOpen, setCityOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const cityRef = useRef<HTMLDivElement>(null);
  const city = getCity(cityId);

  useEffect(() => {
    if (!cityOpen) return;

    const onClick = (event: MouseEvent) => {
      if (!cityRef.current?.contains(event.target as Node)) setCityOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCityOpen(false);
    };

    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [cityOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-lg items-center gap-2 px-4">
          <div className="relative min-w-0 flex-1" ref={cityRef}>
            <button
              type="button"
              onClick={() => setCityOpen((open) => !open)}
              aria-expanded={cityOpen}
              aria-haspopup="listbox"
              className="flex max-w-full items-center gap-1.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-surface2"
            >
              <MapPin size={15} className="shrink-0 text-brand" />
              <span className="truncate text-sm font-bold text-ink">{city.name}</span>
              <ChevronDown
                size={14}
                className={cn(
                  'shrink-0 text-muted transition-transform duration-150',
                  cityOpen && 'rotate-180',
                )}
              />
            </button>

            {cityOpen && (
              <div
                role="listbox"
                className="absolute left-0 top-full z-40 mt-1.5 w-64 animate-pop-in overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-float"
              >
                <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
                  Избор на град
                </p>
                {CITIES.map((item) => {
                  const active = item.id === cityId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setCityId(item.id);
                        setCityOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition-colors',
                        active
                          ? 'bg-brand-soft font-semibold text-brand-ink dark:text-brand'
                          : 'text-ink hover:bg-surface2',
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block truncate">{item.name}</span>
                        <span className="block truncate text-[10px] font-normal text-muted">
                          {item.note}
                        </span>
                      </span>
                      {active && <Check size={15} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Търсене на линии и спирки"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface2 hover:text-ink"
          >
            <Search size={18} />
          </button>
        </div>
      </header>

      {searchOpen && <GlobalSearch onClose={() => setSearchOpen(false)} />}
    </>
  );
}

function GlobalSearch({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { cityId } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const normalized = query.trim().toLowerCase();

  const lineResults = normalized
    ? LINES.filter(
        (line) =>
          line.cityId === cityId &&
          (line.number.toLowerCase().includes(normalized) ||
            line.name.toLowerCase().includes(normalized)),
      ).slice(0, 5)
    : [];

  const stopResults = normalized
    ? STOPS.filter(
        (stop) =>
          stop.cityId === cityId &&
          (stop.name.toLowerCase().includes(normalized) ||
            stop.code.toLowerCase().includes(normalized)),
      ).slice(0, 5)
    : [];

  const hasResults = lineResults.length > 0 || stopResults.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg/95 backdrop-blur-sm animate-fade-in">
      <div className="mx-auto w-full max-w-lg px-4 pt-4">
        <div className="flex items-center gap-2">
          <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-line bg-surface px-3">
            <Search size={17} className="shrink-0 text-muted" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Линия, номер или спирка…"
              className="h-full w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Изчисти"
                className="text-muted hover:text-ink"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl px-3 text-sm font-semibold text-brand"
          >
            Затвори
          </button>
        </div>

        <div className="mt-4 max-h-[70vh] overflow-y-auto scrollbar-thin pb-6">
          {!normalized && (
            <p className="px-1 py-6 text-center text-xs text-muted">
              Въведете номер на линия или име на спирка в избрания град.
            </p>
          )}

          {normalized && !hasResults && (
            <p className="px-1 py-6 text-center text-xs text-muted">
              Няма намерени резултати за „{query}“.
            </p>
          )}

          {lineResults.length > 0 && (
            <div className="mb-4">
              <p className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                Линии
              </p>
              <div className="overflow-hidden rounded-2xl border border-line bg-surface">
                {lineResults.map((line) => (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => {
                      navigate(`/lines/${line.id}`);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 border-b border-line px-3 py-2.5 text-left last:border-0 hover:bg-surface2"
                  >
                    <LineBadge line={line} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {line.name}
                      </span>
                      <span className="block text-[11px] text-muted">
                        {line.stopIds.length} спирки · {line.durationMinutes} мин.
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {stopResults.length > 0 && (
            <div>
              <p className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                Спирки
              </p>
              <div className="overflow-hidden rounded-2xl border border-line bg-surface">
                {stopResults.map((stop) => (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => {
                      navigate(`/stops/${stop.id}`);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 border-b border-line px-3 py-2.5 text-left last:border-0 hover:bg-surface2"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <MapPin size={14} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {stop.name}
                      </span>
                      <span className="block text-[11px] text-muted">Код {stop.code}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
