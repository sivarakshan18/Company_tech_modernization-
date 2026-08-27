'use client';

import type { ReactNode } from 'react';

import { PALETTE } from '@/lib/three/palette';

// Atoms shared by the right panel's five tabs. These were duplicated across
// FlightDetailsPanel, ProjectOptimizationPanel and FlightBreakdownPanel before those
// shells were folded into one tabbed panel; one copy now, so a spacing change lands
// everywhere at once.

/** A labelled tile — the reference's 2x2 metric grid cell. */
export function Metric({
  label,
  value,
  color,
  title,
}: {
  label: string;
  value: string;
  color?: string;
  title?: string;
}) {
  return (
    <div className="rounded-md bg-chrome-inset px-2 py-1.5" title={title}>
      <div className="text-[9.5px] text-text-faint">{label}</div>
      <div
        className="truncate text-[12px] font-medium"
        style={{ color: color ?? 'var(--color-text-primary)' }}
      >
        {value}
      </div>
    </div>
  );
}

/** A titled block with an optional right-aligned action. */
export function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mt-3 border-t border-chrome-border pt-3 first:mt-0 first:border-t-0 first:pt-0">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-[10.5px] text-text-muted">{title}</span>
        {action}
      </div>
      {children}
    </div>
  );
}

/** Label/value row. */
export function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-[3px] text-[11.5px]">
      <span className="shrink-0 text-text-muted">{label}</span>
      <span className="truncate text-right font-medium text-text-primary">{value}</span>
    </div>
  );
}

/** A labelled 0..100 bar — the reference's "Project health" rows. */
export function Bar({ label, pct, color }: { label: string; pct: number; color?: string }) {
  const safe = Number.isFinite(pct) ? Math.round(Math.min(100, Math.max(0, pct))) : 0;
  const tone = color ?? (safe >= 70 ? PALETTE.emerald : safe >= 40 ? PALETTE.amber : PALETTE.coral);
  return (
    <div className="flex items-center gap-2">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: tone }} />
      {/* 112px, not 92. It was sized for the velocity components ("Schedule adherence",
          "Relevant experience"), which truncated mid-word at 92; those rows are gone but the
          width stays, because it is what keeps every bar in the panel starting on one line. */}
      <span className="w-[112px] shrink-0 truncate text-[11px] text-text-secondary" title={label}>
        {label}
      </span>
      <span className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
        <span
          className="block h-full rounded-full transition-[width] duration-500"
          style={{ width: `${safe}%`, backgroundColor: tone }}
        />
      </span>
      <span className="w-8 shrink-0 text-right font-mono text-[10.5px] text-text-primary tabular-nums">
        {safe}%
      </span>
    </div>
  );
}

export function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function isLate(eta: string, target: string): boolean {
  const a = new Date(eta).getTime();
  const b = new Date(target).getTime();
  return Number.isFinite(a) && Number.isFinite(b) && a > b;
}

/** Case/punctuation-insensitive skill matching, shared by team and capability views. */
export function normalizeSkill(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Inline error strip. */
export function ErrorStrip({ children }: { children: ReactNode }) {
  return (
    <div className="mt-3 rounded-md bg-brand-coral/15 px-2 py-1.5 text-[10.5px] text-brand-coral">
      {children}
    </div>
  );
}
