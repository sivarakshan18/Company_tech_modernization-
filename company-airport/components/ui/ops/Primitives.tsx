'use client';

import type { ReactNode } from 'react';

// Small shared ops-chrome atoms: buttons, status dots, badges, meters.
//
// `StatGrid`/`StatTile` used to live here and are deleted: the Control Tower was their only
// consumer and its rebuild replaced the hairline-divided tile strip with headline cards that
// carry their own supporting facts. Nothing else ever adopted them.

interface OpsButtonProps {
  children: ReactNode;
  onClick?: () => void;
  /** solid = white fill (the reference's primary CTA); the rest are quieter. */
  variant?: 'solid' | 'outline' | 'ghost' | 'accent';
  disabled?: boolean;
  className?: string;
  title?: string;
  /**
   * Data attributes pass through to the real <button>. The headless verification driver
   * scopes its queries to data hooks rather than to button text — the always-mounted
   * DashboardPanel means a text search can find an invisible copy of the same control.
   */
  [dataAttribute: `data-${string}`]: unknown;
}

export function OpsButton({
  children,
  onClick,
  variant = 'outline',
  disabled,
  className = '',
  title,
  ...dataAttributes
}: OpsButtonProps) {
  const base =
    'inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-3 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40';
  const variants: Record<string, string> = {
    solid: 'bg-white text-[#0e1216] hover:bg-white/90',
    accent: 'bg-brand-accent/15 text-brand-accent ring-1 ring-inset ring-brand-accent/40 hover:bg-brand-accent/25',
    outline:
      'bg-white/[0.03] text-text-primary ring-1 ring-inset ring-chrome-border-strong hover:bg-white/[0.07]',
    ghost: 'text-text-secondary hover:bg-white/5 hover:text-text-primary',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`${base} ${variants[variant]} ${className}`}
      {...dataAttributes}
    >
      {children}
    </button>
  );
}

/** Status dot — always paired with a text label, never the sole cue. */
export function StatusDot({ color, pulse = false }: { color: string; pulse?: boolean }) {
  return (
    <span className="relative flex h-1.5 w-1.5 shrink-0">
      {pulse && (
        <span
          className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
          style={{ backgroundColor: color }}
        />
      )}
      <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
    </span>
  );
}

export function Chip({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span
      className="inline-flex items-center rounded px-1.5 py-[2px] text-[11px] font-medium"
      style={
        color
          ? { color, backgroundColor: `${color}1f` }
          : { color: 'var(--color-text-secondary)', backgroundColor: 'rgba(255,255,255,0.06)' }
      }
    >
      {children}
    </span>
  );
}

/**
 * Progress meter. `value` is 0..100 and is clamped defensively.
 *
 * 1.5px rather than 1px: at 1px a bar sitting at a few percent rendered as a fleck that was
 * hard to tell from a rendering artefact, which is the opposite of what a meter is for.
 */
export function Meter({ value, color = 'var(--color-brand-accent)' }: { value: number; color?: string }) {
  const safe = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${safe}%`, backgroundColor: color }}
      />
    </div>
  );
}
