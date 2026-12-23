import {
  CheckCircle2,
  Code2,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { InteractiveSandboxConfig, ModuleId } from '../../shared/types.ts';

interface TestOutcome {
  name: string;
  passed: boolean;
  error?: string;
  hint: string;
}

interface WorkerResponse {
  logs: string[];
  results: TestOutcome[];
  runtimeError?: string;
}

interface CodeSandboxProps {
  moduleId: ModuleId;
  sandbox: InteractiveSandboxConfig;
  alreadyPassed: boolean;
  onAllTestsPassed: () => void;
}

function buildWorkerSource(): string {
  return `
self.onmessage = function(ev) {
  var code = ev.data.code;
  var testCases = ev.data.testCases;
  var logs = [];
  var safeConsole = {
    log: function() {
      var parts = [];
      for (var i = 0; i < arguments.length; i++) {
        var v = arguments[i];
        try {
          parts.push(typeof v === 'string' ? v : JSON.stringify(v, null, 2));
        } catch (e) {
          parts.push(String(v));
        }
      }
      logs.push(parts.join(' '));
    },
    warn: function() { safeConsole.log.apply(null, arguments); },
    error: function() { safeConsole.log.apply(null, arguments); }
  };

  var results = [];
  try {
    for (var t = 0; t < testCases.length; t++) {
      var tc = testCases[t];
      try {
        var runner = new Function('console', code + '\\n;\\n' + tc.assertionCode);
        var out = runner(safeConsole);
        if (out === false) {
          results.push({ name: tc.name, passed: false, error: 'Assertion ergab false.', hint: tc.hint });
        } else {
          results.push({ name: tc.name, passed: true, hint: tc.hint });
        }
      } catch (err) {
        results.push({
          name: tc.name,
          passed: false,
          error: err && err.message ? String(err.message) : String(err),
          hint: tc.hint
        });
      }
      if (t > 0) {
        // Keep console logs only from the first run to avoid duplicate log spam
        logs = logs.slice(0, 40);
      }
    }
    self.postMessage({ logs: logs, results: results });
  } catch (fatal) {
    self.postMessage({
      logs: logs,
      results: [],
      runtimeError: fatal && fatal.message ? String(fatal.message) : String(fatal)
    });
  }
};
`;
}

export function CodeSandbox({
  moduleId,
  sandbox,
  alreadyPassed,
  onAllTestsPassed,
}: CodeSandboxProps) {
  const editorId = useId();
  const [code, setCode] = useState(sandbox.starterCode);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [results, setResults] = useState<TestOutcome[] | null>(null);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const activeWorkerRef = useRef<Worker | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setCode(sandbox.starterCode);
    setLogs([]);
    setResults(null);
    setRuntimeError(null);
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      if (activeWorkerRef.current) {
        activeWorkerRef.current.terminate();
        activeWorkerRef.current = null;
      }
    };
  }, [moduleId, sandbox.starterCode]);

  const stopWorker = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (activeWorkerRef.current) {
      activeWorkerRef.current.terminate();
      activeWorkerRef.current = null;
    }
  };

  const runSandbox = () => {
    stopWorker();
    setRunning(true);
    setRuntimeError(null);
    setLogs([]);
    setResults(null);

    const handleOutcome = (data: WorkerResponse) => {
      stopWorker();
      setRunning(false);
      setLogs(data.logs ?? []);
      if (data.runtimeError) {
        setRuntimeError(data.runtimeError);
        setResults([]);
        return;
      }
      const list = data.results ?? [];
      setResults(list);
      if (list.length > 0 && list.every((r) => r.passed)) {
        onAllTestsPassed();
      }
    };

    try {
      const blob = new Blob([buildWorkerSource()], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      const worker = new Worker(workerUrl);
      activeWorkerRef.current = worker;

      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        URL.revokeObjectURL(workerUrl);
        handleOutcome(event.data);
      };

      worker.onerror = (err) => {
        URL.revokeObjectURL(workerUrl);
        stopWorker();
        setRunning(false);
        setRuntimeError(err.message || 'Syntax- oder Laufzeitfehler in der Sandbox.');
      };

      timeoutRef.current = window.setTimeout(() => {
        URL.revokeObjectURL(workerUrl);
        stopWorker();
        setRunning(false);
        setRuntimeError('Zeitlimit überschritten (1,5 s) — prüfe auf Endlosschleifen.');
      }, 1500);

      worker.postMessage({
        code,
        testCases: sandbox.testCases,
      });
    } catch {
      // Fallback if Worker/Blob URL is blocked by environment policy
      stopWorker();
      const capturedLogs: string[] = [];
      const mockConsole = {
        log: (...args: unknown[]) =>
          capturedLogs.push(
            args
              .map((a) => {
                if (typeof a === 'string') return a;
                try {
                  return JSON.stringify(a);
                } catch {
                  return String(a);
                }
              })
              .join(' ')
          ),
      };
      const fallbackResults: TestOutcome[] = sandbox.testCases.map((tc) => {
        try {
          const fn = new Function('console', `${code}\n;\n${tc.assertionCode}`);
          const res = fn(mockConsole);
          if (res === false) {
            return { name: tc.name, passed: false, error: 'Assertion ergab false.', hint: tc.hint };
          }
          return { name: tc.name, passed: true, hint: tc.hint };
        } catch (err) {
          return {
            name: tc.name,
            passed: false,
            error: err instanceof Error ? err.message : String(err),
            hint: tc.hint,
          };
        }
      });
      handleOutcome({ logs: capturedLogs.slice(0, 40), results: fallbackResults });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  };

  const passedCount = results ? results.filter((r) => r.passed).length : 0;
  const allPassed = results !== null && results.length > 0 && passedCount === results.length;

  return (
    <section
      aria-label={`Interaktive Code-Sandbox für ${moduleId}`}
      className="m3-card-elevated p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--md-sys-color-primary-container)] px-3 py-0.5 text-xs font-semibold text-[var(--md-sys-color-on-primary-container)]">
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              Interaktive Browser-Sandbox (JS/TS-Logik)
            </span>
            {(alreadyPassed || allPassed) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--md-sys-color-tertiary-container)] px-2.5 py-0.5 text-xs font-semibold text-[var(--md-sys-color-on-tertiary-container)]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Bestanden
              </span>
            )}
          </div>
          <h2 className="text-lg font-semibold text-[var(--md-sys-color-on-surface)]">
            {sandbox.title}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {sandbox.description}
          </p>
        </div>
      </div>

      {/* Editor */}
      <div className="rounded-2xl border border-[var(--code-border)] bg-[var(--code-bg)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--code-border)] bg-[var(--code-header-bg)] px-4 py-2 text-xs text-[var(--code-text)]">
          <label htmlFor={editorId} className="font-mono font-semibold">
            challenge-{moduleId.toLowerCase()}.js · Isolierter Web Worker (1,5 s Limit)
          </label>
          <span className="font-mono text-[11px] text-[var(--code-muted)]">
            {code.split('\n').length} Zeilen
          </span>
        </div>
        <textarea
          id={editorId}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          rows={12}
          className="code-surface block w-full resize-y border-0 p-4 font-mono text-xs sm:text-[13px] leading-relaxed focus-visible:outline-offset-[-2px]"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={runSandbox}
          disabled={running}
          className="m3-btn-filled text-sm disabled:opacity-60"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          {running ? 'Teste im Worker…' : 'Ausführen & Tests prüfen'}
        </button>

        <button
          type="button"
          onClick={() => {
            setCode(sandbox.solutionCode);
            setResults(null);
            setRuntimeError(null);
          }}
          className="m3-btn-tonal text-xs sm:text-sm"
        >
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
          Musterlösung laden
        </button>

        <button
          type="button"
          onClick={() => {
            setCode(sandbox.starterCode);
            setResults(null);
            setLogs([]);
            setRuntimeError(null);
          }}
          className="m3-btn-outlined text-xs sm:text-sm"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Zurücksetzen
        </button>
      </div>

      {/* Runtime Error */}
      {runtimeError && (
        <div
          role="alert"
          className="rounded-2xl border border-[var(--md-sys-color-error)] bg-[var(--md-sys-color-error-container)] p-3.5 text-xs sm:text-sm text-[var(--md-sys-color-on-error-container)] flex items-start gap-2"
        >
          <XCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="font-mono break-words">{runtimeError}</span>
        </div>
      )}

      {/* Test Results */}
      {results && results.length > 0 && (
        <div className="space-y-2.5" role="status" aria-live="polite">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--md-sys-color-on-surface)]">
              Testergebnis: {passedCount}/{results.length} bestanden
            </span>
            {allPassed && (
              <span className="text-[var(--md-sys-color-tertiary)]">
                Im Modulfortschritt gespeichert
              </span>
            )}
          </div>
          <ul className="space-y-2">
            {results.map((r, i) => (
              <li
                key={i}
                className={`rounded-2xl border p-3.5 text-xs sm:text-sm ${
                  r.passed
                    ? 'border-[var(--md-sys-color-tertiary)] bg-[var(--md-sys-color-tertiary-container)]/50 text-[var(--md-sys-color-on-surface)]'
                    : 'border-[var(--md-sys-color-error)] bg-[var(--md-sys-color-error-container)]/55 text-[var(--md-sys-color-on-surface)]'
                }`}
              >
                <div className="flex items-start gap-2 font-semibold">
                  {r.passed ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 mt-0.5 text-[var(--md-sys-color-tertiary)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="h-4 w-4 shrink-0 mt-0.5 text-[var(--md-sys-color-error)]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{r.name}</span>
                </div>
                {!r.passed && (
                  <div className="mt-1.5 ml-6 space-y-1 text-xs">
                    {r.error && (
                      <p className="font-mono text-[var(--md-sys-color-error)]">{r.error}</p>
                    )}
                    <p className="text-[var(--md-sys-color-on-surface-variant)]">
                      <strong>Tipp:</strong> {r.hint}
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Console output */}
      {logs.length > 0 && (
        <div className="rounded-2xl border border-[var(--code-border)] bg-[var(--code-bg)] p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--code-muted)]">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Konsolenausgabe
          </div>
          <pre className="m-0 overflow-x-auto font-mono text-xs text-[var(--code-text)] whitespace-pre-wrap">
            {logs.join('\n')}
          </pre>
        </div>
      )}
    </section>
  );
}
