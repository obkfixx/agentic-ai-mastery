import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ChunkErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
  label?: string;
}

interface ChunkErrorBoundaryState {
  hasError: boolean;
}

export class ChunkErrorBoundary extends Component<
  ChunkErrorBoundaryProps,
  ChunkErrorBoundaryState
> {
  state: ChunkErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ChunkErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: ChunkErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ChunkErrorBoundary]', this.props.label ?? 'chunk', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-[var(--md-sys-color-error)]/40 bg-[var(--md-sys-color-error-container)]/35 p-4 text-xs sm:text-sm text-[var(--md-sys-color-on-surface)] flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-[var(--md-sys-color-error)]"
              aria-hidden="true"
            />
            <span>
              {this.props.label ?? 'Dieser Bereich'} konnte nicht geladen werden. Bitte erneut versuchen.
            </span>
          </div>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="m3-btn-outlined gap-1.5 text-xs min-h-8 py-1 px-3"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Erneut laden
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
