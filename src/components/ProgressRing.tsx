import type { CSSProperties } from 'react';

interface ProgressRingProps {
  value: number;
  size?: number;
  thickness?: number;
  label: string;
  valueText?: string;
  centerPrimary: string;
  centerSecondary?: string;
  className?: string;
}

export function ProgressRing({
  value,
  size = 112,
  thickness = 10,
  label,
  valueText,
  centerPrimary,
  centerSecondary,
  className = '',
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const style = {
    ['--size' as string]: `${size}px`,
    ['--thickness' as string]: `${thickness}px`,
    ['--value' as string]: clamped,
  } as CSSProperties;

  return (
    <div className={`m3-progress-ring-wrapper ${className}`}>
      <progress
        value={clamped}
        max={100}
        aria-label={label}
        aria-valuetext={valueText ?? `${clamped}%`}
        className="m3-progress-ring"
        style={style}
      />
      <div className="m3-progress-ring-content" aria-hidden="true">
        <span className="font-mono text-xl font-bold leading-none text-[var(--md-sys-color-on-surface)]">
          {centerPrimary}
        </span>
        {centerSecondary && (
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
            {centerSecondary}
          </span>
        )}
      </div>
    </div>
  );
}
