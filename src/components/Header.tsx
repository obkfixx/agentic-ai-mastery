import {
  BookOpen,
  Compass,
  Moon,
  Network,
  RefreshCw,
  Search,
  Sun,
  UserCheck,
  UserCircle2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AuthUser, ModuleId } from '../../shared/types.ts';
import type { SyncStatus } from '../hooks/useLearningState.ts';
import {
  resolveTheme,
  subscribeThemeChanges,
  toggleComfortTheme,
} from '../lib/theme.ts';

export type AppView = 'graph' | 'studio' | 'review' | 'glossary';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  dueReviewCount: number;
  masteredCount: number;
  totalCount: number;
  activeModuleId: ModuleId;
  user: AuthUser | null;
  syncStatus: SyncStatus;
  accessLocked?: boolean;
  onOpenSearch: () => void;
  onOpenAccountModal: () => void;
}

export function Header({
  activeView,
  onChangeView,
  dueReviewCount,
  masteredCount,
  totalCount,
  activeModuleId,
  user,
  syncStatus,
  accessLocked = false,
  onOpenSearch,
  onOpenAccountModal,
}: HeaderProps) {
  const [renderedTheme, setRenderedTheme] = useState<'light' | 'dark'>(() => resolveTheme());

  useEffect(() => {
    setRenderedTheme(resolveTheme());
    return subscribeThemeChanges(() => {
      setRenderedTheme(resolveTheme());
    });
  }, []);

  const navItems: Array<{
    id: AppView;
    label: string;
    icon: typeof Network;
    badge?: string | number;
  }> = [
    { id: 'graph', label: 'Wissensgraph', icon: Network },
    { id: 'studio', label: `Lernstudio (${activeModuleId})`, icon: Compass },
    {
      id: 'review',
      label: '5-Min-Review',
      icon: RefreshCw,
      badge: dueReviewCount > 0 ? dueReviewCount : undefined,
    },
    { id: 'glossary', label: 'Glossar A–Z', icon: BookOpen },
  ];

  const syncLabel =
    syncStatus === 'synced'
      ? 'In Datenbank synchronisiert'
      : syncStatus === 'syncing'
        ? 'Synchronisiert...'
        : syncStatus === 'error'
          ? 'Sync-Fehler (lokal gespeichert)'
          : 'Lokal im Browser gespeichert';

  return (
    <div className="lms-header-sticky">
      <header className="lms-header-bar">
        <div className="mx-auto flex max-w-7xl flex-wrap xl:flex-nowrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
          {/* Brand */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => onChangeView('graph')}
              className="flex items-center gap-2.5 rounded-xl pr-2 text-left transition-colors hover:bg-[var(--md-sys-color-surface-container)]"
            >
              <span
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold tracking-tight text-white shadow-sm"
                style={{
                  background:
                    'linear-gradient(135deg, var(--md-sys-color-primary), var(--md-sys-color-primary-ledge))',
                }}
              >
                AI
              </span>
              <div className="whitespace-nowrap">
                <span className="block font-display text-sm font-extrabold tracking-tight text-[var(--md-sys-color-on-surface)]">
                  Agentic AI Mastery
                </span>
                <span className="hidden sm:block text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)] tabular-nums">
                  Transformation Track · {masteredCount}/{totalCount} Mastered
                </span>
              </div>
            </button>
          </div>

          {/* Primary Navigation with crisp hairline underline (no double pill fill) */}
          <nav aria-label="Hauptnavigation" className="order-3 w-full xl:order-2 xl:w-auto">
            <ul className="anchor-nav flex flex-wrap xl:flex-nowrap items-center gap-1 list-none m-0 p-0 pb-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <li key={item.id} data-active={isActive ? 'true' : undefined}>
                    <button
                      type="button"
                      onClick={() => onChangeView(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs sm:text-[13px] font-semibold transition-colors ${
                        isActive
                          ? 'text-[var(--md-sys-color-on-surface)]'
                          : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--md-sys-color-warning-container)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--md-sys-color-on-warning-container)] tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

        {/* Utilities */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 xl:order-3">
          <button
            type="button"
            disabled={accessLocked}
            onClick={onOpenSearch}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] px-2.5 py-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:border-[var(--md-sys-color-primary)] hover:text-[var(--md-sys-color-on-surface)] disabled:opacity-45"
            aria-label="Schnellsuche öffnen (Strg+K oder Cmd+K)"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Suche</span>
            <kbd className="hidden md:inline-block rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => toggleComfortTheme()}
            aria-label={
              renderedTheme === 'dark'
                ? 'Zum hellen Design wechseln'
                : 'Zum dunklen Design wechseln'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:border-[var(--md-sys-color-primary)] hover:text-[var(--md-sys-color-on-surface)]"
          >
            {renderedTheme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAccountModal}
            aria-label={`Konto & Backup öffnen (${user ? user.displayName : 'Gast'}, ${syncLabel})`}
            className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface)] transition-colors hover:border-[var(--md-sys-color-primary)]"
          >
            {user ? (
              <UserCheck
                className="h-3.5 w-3.5 text-[var(--md-sys-color-tertiary)]"
                aria-hidden="true"
              />
            ) : (
              <UserCircle2
                className="h-3.5 w-3.5 text-[var(--md-sys-color-on-surface-variant)]"
                aria-hidden="true"
              />
            )}
            <span className="hidden sm:inline max-w-[7rem] truncate">
              {user ? user.displayName : 'Gast · Konto'}
            </span>
            <span
              className={`hidden sm:inline-block h-2 w-2 rounded-full ${
                syncStatus === 'synced'
                  ? 'bg-[var(--md-sys-color-tertiary)]'
                  : syncStatus === 'syncing'
                    ? 'bg-[var(--md-sys-color-primary)]'
                    : syncStatus === 'error'
                      ? 'bg-[var(--md-sys-color-error)]'
                      : 'bg-[var(--md-sys-color-outline)]'
              }`}
              title={syncLabel}
              aria-hidden="true"
            />
            <span className="sr-only">{syncLabel}</span>
          </button>
        </div>
      </div>
      </header>
    </div>
  );
}
