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

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onChangeView('graph')}
            className="flex items-center gap-2.5 text-left rounded-lg focus-visible:outline-2"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono text-sm font-bold shadow-[var(--shadow-sm)]">
              AI
            </span>
            <div>
              <span className="block text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Agentic AI Orchestration
              </span>
              <span className="block text-[11px] text-[var(--text-muted)]">
                Transformationsführung · {masteredCount}/{totalCount} Mastered
              </span>
            </div>
          </button>
        </div>

        {/* Primary Anchor-Underline Navigation */}
        <nav aria-label="Hauptnavigation" className="order-3 w-full lg:order-2 lg:w-auto">
          <ul
            className="anchor-tabs anchor-tabs-nav border-b border-transparent"
            style={{ ['--tab-anchor' as string]: '--nav-active' }}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <li key={item.id} data-active={isActive ? 'true' : 'false'}>
                  <button
                    type="button"
                    onClick={() => onChangeView(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium transition-colors rounded-t-lg ${
                      isActive
                        ? 'text-[var(--accent)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--status-review-soft)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--status-review)]">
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
        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            aria-label="Schnellsuche öffnen (Strg+K oder Cmd+K)"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Suche</span>
            <kbd className="hidden md:inline-block rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            {user ? (
              <UserCheck className="h-3.5 w-3.5 text-[var(--status-mastered)]" aria-hidden="true" />
            ) : (
              <UserCircle2 className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            )}
            <span className="max-w-[7rem] truncate">
              {user ? user.displayName : 'Gast · Konto'}
            </span>
            <span
              className={`hidden sm:inline-block h-2 w-2 rounded-full ${
                syncStatus === 'synced'
                  ? 'bg-[var(--status-mastered)]'
                  : syncStatus === 'syncing'
                    ? 'bg-[var(--status-open)]'
                    : syncStatus === 'error'
                      ? 'bg-[var(--status-danger)]'
                      : 'bg-[var(--text-muted)]'
              }`}
              title={
                syncStatus === 'synced'
                  ? 'In Datenbank synchronisiert'
                  : syncStatus === 'syncing'
                    ? 'Synchronisiert...'
                    : syncStatus === 'error'
                      ? 'Sync-Fehler (lokal gespeichert)'
                      : 'Lokal im Browser gespeichert'
              }
            />
          </button>
        </div>
      </div>
    </header>
  );
}
