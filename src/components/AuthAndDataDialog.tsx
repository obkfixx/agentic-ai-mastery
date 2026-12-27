import {
  Check,
  CheckCircle2,
  Database,
  Download,
  Eye,
  EyeOff,
  FastForward,
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { AuthUser, CoachProvider } from '../../shared/types.ts';
import { attachDialogHelpers, closeDialogWithMotion } from '../lib/dialog.ts';
import {
  getStoredSeedTheme,
  getStoredThemePreference,
  getSystemTheme,
  M3_SEED_THEMES,
  resolveTheme,
  setSeedTheme,
  setThemePreference,
  subscribeThemeChanges,
  type M3SeedTheme,
  type ThemePreference,
} from '../lib/theme.ts';

interface AuthAndDataDialogProps {
  open: boolean;
  user: AuthUser | null;
  accessGateRequired: boolean;
  accessUnlocked: boolean;
  allowRegistration: boolean;
  googleSsoEnabled: boolean;
  storageMode: 'postgres' | 'local-json';
  coachProvider: CoachProvider;
  onClose: () => void;
  onUnlockAccess: (code: string) => Promise<void>;
  onRegister: (params: {
    email: string;
    displayName: string;
    password: string;
  }) => Promise<void>;
  onLogin: (params: { email: string; password: string }) => Promise<void>;
  onLogout: () => Promise<void>;
  onMarkTier0Known: () => void;
  onLoadDemo: () => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
  onResetAll: () => void;
}

export function AuthAndDataDialog({
  open,
  user,
  accessGateRequired,
  accessUnlocked,
  allowRegistration,
  googleSsoEnabled,
  storageMode,
  coachProvider,
  onClose,
  onUnlockAccess,
  onRegister,
  onLogin,
  onLogout,
  onMarkTier0Known,
  onLoadDemo,
  onExportJson,
  onImportJson,
  onResetAll,
}: AuthAndDataDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const titleId = useId();
  const accessCodeId = useId();
  const loginEmailId = useId();
  const loginPwId = useId();
  const regNameId = useId();
  const regEmailId = useId();
  const regPwId = useId();

  const [tab, setTab] = useState<'account' | 'settings'>('account');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [showPassword, setShowPassword] = useState(false);

  const [accessCode, setAccessCode] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const seedRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    getStoredThemePreference()
  );
  const [sysTheme, setSysTheme] = useState<'light' | 'dark'>(() => getSystemTheme());
  const [seedTheme, setSeedThemeState] = useState<M3SeedTheme>(() => getStoredSeedTheme());
  const [renderedTheme, setRenderedTheme] = useState<'light' | 'dark'>(() => resolveTheme());

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatarUrl]);

  useEffect(() => {
    return subscribeThemeChanges(() => {
      setThemePref(getStoredThemePreference());
      setSysTheme(getSystemTheme());
      setSeedThemeState(getStoredSeedTheme());
      setRenderedTheme(resolveTheme());
    });
  }, []);

  useEffect(() => {
    if (!allowRegistration && authMode === 'register') {
      setAuthMode('login');
    }
  }, [allowRegistration, authMode]);

  const mustUnlockGate = accessGateRequired && !accessUnlocked;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    return attachDialogHelpers(dialog, () => {
      if (!mustUnlockGate) {
        onClose();
      }
    });
  }, [onClose, mustUnlockGate]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const shouldBeOpen = open || mustUnlockGate;
    if (shouldBeOpen && !dialog.open) {
      setErrorMsg(null);
      setConfirmReset(false);
      dialog.showModal();
    } else if (!shouldBeOpen && dialog.open) {
      void closeDialogWithMotion(dialog);
    }
  }, [open, mustUnlockGate]);

  const handleAccessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onUnlockAccess(accessCode);
      setAccessCode('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Zugangscode ungültig.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      if (authMode === 'register' && allowRegistration) {
        await onRegister({ email, displayName, password });
      } else {
        await onLogin({ email, password });
      }
      setPassword('');
      void closeDialogWithMotion(dialogRef.current);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onLogout();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Abmeldung fehlgeschlagen.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    try {
      const text = await file.text();
      onImportJson(text);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Import fehlgeschlagen.');
    }
  };

  const handleSeedKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const total = M3_SEED_THEMES.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % total;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + total) % total;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = total - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = M3_SEED_THEMES[nextIdx]!;
      setSeedTheme(target.id);
      seedRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: mustUnlockGate ? 'none' : 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      className="studio-dialog w-[min(34rem,calc(100vw-2rem))] rounded-2xl p-0 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
        <h2 id={titleId} className="text-base font-semibold text-[var(--text-primary)]">
          {mustUnlockGate
            ? 'Geschützter Lernbereich · Zugangscode'
            : 'Konto, Cloud-Sync & Einstellungen'}
        </h2>
        {!mustUnlockGate && (
          <button
            type="button"
            onClick={() => void closeDialogWithMotion(dialogRef.current)}
            aria-label="Dialog schließen"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {mustUnlockGate ? (
        <form
          onSubmit={(e) => void handleAccessSubmit(e)}
          className="max-h-[min(80dvh,42rem)] overflow-y-auto p-5 space-y-4"
        >
          <p className="text-sm text-[var(--text-secondary)]">
            Diese Instanz ist mit einem Team-Zugangscode (<span className="font-mono">APP_ACCESS_CODE</span>) geschützt. Bitte gib den Code ein, um fortzufahren.
          </p>

          <div className="space-y-1.5">
            <label htmlFor={accessCodeId} className="block text-xs font-semibold text-[var(--text-primary)]">
              Zugangscode
            </label>
            <input
              id={accessCodeId}
              type="password"
              required
              autoFocus
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Prüfe…' : 'Zugang freischalten'}
          </button>
        </form>
      ) : (
        <div className="max-h-[min(80dvh,42rem)] min-h-[24rem] overflow-y-auto p-5 space-y-5">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              aria-pressed={tab === 'account'}
              onClick={() => {
                setTab('account');
                setErrorMsg(null);
              }}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                tab === 'account'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Konto &amp; Cloud-Sync
            </button>
            <button
              type="button"
              aria-pressed={tab === 'settings'}
              onClick={() => {
                setTab('settings');
                setErrorMsg(null);
              }}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                tab === 'settings'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Design &amp; Daten-Tools
            </button>
          </div>

          {tab === 'account' ? (
            user ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] p-4 flex items-start gap-3">
                  {user.avatarUrl && !avatarError ? (
                    <img
                      src={user.avatarUrl}
                      alt=""
                      width={40}
                      height={40}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarError(true)}
                      className="h-10 w-10 rounded-full border border-[var(--border-subtle)] object-cover shrink-0"
                    />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-[var(--status-mastered)] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="text-sm min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[var(--text-primary)] truncate">
                        Angemeldet als {user.displayName}
                      </p>
                      {user.authProvider === 'google' && (
                        <span className="inline-flex items-center rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] border border-[var(--border-subtle)]">
                          Google SSO
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] truncate">{user.email}</p>
                    <p className="mt-1 text-xs text-[var(--status-mastered)]">
                      Dein Fortschritt wird automatisch in {storageMode === 'postgres' ? 'PostgreSQL' : 'lokaler DB'} gespeichert.
                    </p>
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleLogout()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--status-danger)] hover:text-[var(--status-danger)] disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Abmelden (weiter im Gastmodus)
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-secondary)]">
                  <strong>Gastmodus aktiv:</strong> Dein Fortschritt wird lokal im Browser gespeichert. Bei Anmeldung werden deine eigenen Modul-Fortschritte automatisch in dein Konto übernommen.
                </div>

                {googleSsoEnabled ? (
                  <div className="space-y-3">
                    <a
                      href="/api/auth/google/start"
                      className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] hover:border-[var(--accent)] hover:bg-[var(--bg-canvas)] transition-colors"
                    >
                      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                        />
                      </svg>
                      Mit Google / Gmail anmelden
                    </a>

                    <div className="relative flex items-center py-0.5">
                      <div className="flex-grow border-t border-[var(--border-subtle)]" />
                      <span className="mx-3 shrink text-[11px] font-medium text-[var(--text-muted)]">
                        oder per E-Mail &amp; Passwort
                      </span>
                      <div className="flex-grow border-t border-[var(--border-subtle)]" />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3 text-xs text-[var(--text-secondary)]">
                    <strong>Google / Gmail SSO:</strong> Sobald <code className="font-mono">GOOGLE_CLIENT_ID</code> und <code className="font-mono">GOOGLE_CLIENT_SECRET</code> im Server-Environment gesetzt sind, erscheint hier der 1-Klick-Button „Mit Google / Gmail anmelden“.
                  </div>
                )}

                {allowRegistration ? (
                  <div className="flex gap-2 text-xs font-semibold">
                    <button
                      type="button"
                      aria-pressed={authMode === 'register'}
                      onClick={() => {
                        setAuthMode('register');
                        setErrorMsg(null);
                      }}
                      className={`flex-1 rounded-lg border py-1.5 ${
                        authMode === 'register'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      Neues Konto anlegen
                    </button>
                    <button
                      type="button"
                      aria-pressed={authMode === 'login'}
                      onClick={() => {
                        setAuthMode('login');
                        setErrorMsg(null);
                      }}
                      className={`flex-1 rounded-lg border py-1.5 ${
                        authMode === 'login'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      Anmelden
                    </button>
                  </div>
                ) : (
                  <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-3 py-2 text-xs text-[var(--text-secondary)]">
                    <strong>Privater Zugang:</strong> Nur Anmeldung für freigeschaltete Konten.
                  </p>
                )}

                {allowRegistration && authMode === 'register' ? (
                  <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-3">
                    <div>
                      <label htmlFor={regNameId} className="block text-xs font-semibold text-[var(--text-primary)]">
                        Name
                      </label>
                      <input
                        id={regNameId}
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        enterKeyHint="next"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="z. B. Lena Hoffmann"
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label htmlFor={regEmailId} className="block text-xs font-semibold text-[var(--text-primary)]">
                        E-Mail-Adresse
                      </label>
                      <input
                        id={regEmailId}
                        name="email"
                        type="email"
                        required
                        autoComplete="username"
                        spellCheck={false}
                        enterKeyHint="next"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@unternehmen.de"
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label htmlFor={regPwId} className="block text-xs font-semibold text-[var(--text-primary)]">
                        Passwort (mind. 8 Zeichen)
                      </label>
                      <div className="relative mt-1">
                        <input
                          id={regPwId}
                          name="new-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          enterKeyHint="done"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 pr-12 text-sm text-[var(--text-primary)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={showPassword ? 'Passwort verbergen' : 'Passwort anzeigen'}
                          className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] disabled:opacity-60"
                    >
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                      {submitting ? 'Erstelle Konto…' : 'Konto erstellen & Fortschritt sichern'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-3">
                    <div>
                      <label htmlFor={loginEmailId} className="block text-xs font-semibold text-[var(--text-primary)]">
                        E-Mail-Adresse
                      </label>
                      <input
                        id={loginEmailId}
                        name="email"
                        type="email"
                        required
                        autoComplete="username"
                        spellCheck={false}
                        enterKeyHint="next"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label htmlFor={loginPwId} className="block text-xs font-semibold text-[var(--text-primary)]">
                        Passwort
                      </label>
                      <div className="relative mt-1">
                        <input
                          id={loginPwId}
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="current-password"
                          enterKeyHint="done"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 pr-12 text-sm text-[var(--text-primary)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={showPassword ? 'Passwort verbergen' : 'Passwort anzeigen'}
                          className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] disabled:opacity-60"
                    >
                      {submitting ? 'Melde an…' : 'Anmelden & Synchronisieren'}
                    </button>
                  </form>
                )}
              </div>
            )
          ) : (
            <div className="space-y-4">
              {/* 3-State Theme Picker */}
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Erscheinungsbild (3-Stufen-Auswahl)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {
                        id: 'system' as ThemePreference,
                        label: `System (${sysTheme === 'dark' ? 'Dunkel' : 'Hell'})`,
                        Icon: Monitor,
                      },
                      { id: 'light' as ThemePreference, label: 'Hell', Icon: Sun },
                      { id: 'dark' as ThemePreference, label: 'Dunkel', Icon: Moon },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.Icon;
                    const active = themePref === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setThemePreference(opt.id)}
                        aria-pressed={active}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span className="text-center leading-tight">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Akzentfarbe Picker */}
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">
                  Akzentfarbe
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label="Akzentfarbe">
                  {M3_SEED_THEMES.map((opt, idx) => {
                    const active = seedTheme === opt.id;
                    const hex = renderedTheme === 'dark' ? opt.darkPreviewHex : opt.previewHex;
                    return (
                      <button
                        key={opt.id}
                        ref={(el) => {
                          seedRefs.current[idx] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        tabIndex={active ? 0 : -1}
                        onClick={() => setSeedTheme(opt.id)}
                        onKeyDown={(e) => handleSeedKeyDown(e, idx)}
                        className={`flex items-center gap-2 rounded-full border-2 px-3 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
                            : 'border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] text-[var(--md-sys-color-on-surface)] hover:border-[var(--md-sys-color-primary)]'
                        }`}
                      >
                        <span
                          className="m3-seed-swatch inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--md-sys-color-outline-variant)]"
                          style={{
                            backgroundColor: hex,
                            color: renderedTheme === 'dark' ? '#101418' : '#ffffff',
                          }}
                        >
                          {active && <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />}
                        </span>
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Progress Tools */}
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Lernstand &amp; Backup
                </span>

                <div className="grid gap-2 grid-cols-1 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      onMarkTier0Known();
                      void closeDialogWithMotion(dialogRef.current);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <FastForward className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    Tier 0 als bekannt
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onLoadDemo();
                      void closeDialogWithMotion(dialogRef.current);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    Demo-Stand laden
                  </button>

                  <button
                    type="button"
                    onClick={onExportJson}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    JSON exportieren
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    JSON importieren
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={(e) => void handleImportFile(e)}
                    className="hidden"
                  />
                </div>
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
                  {errorMsg}
                </p>
              )}

              {/* Reset with confirmation */}
              <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  Storage: {storageMode} · Coach: {coachProvider}
                </span>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-danger)] hover:underline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Fortschritt zurücksetzen
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Abbrechen
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                        void closeDialogWithMotion(dialogRef.current);
                      }}
                      className="rounded-lg bg-[var(--status-danger)] px-2.5 py-1 text-xs font-semibold text-[var(--md-sys-color-on-error)]"
                    >
                      Wirklich komplett löschen
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
