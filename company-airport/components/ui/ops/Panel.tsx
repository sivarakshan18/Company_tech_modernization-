'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

import { Icon } from './Icon';

// The floating ops panel — the single card shape every HUD overlay uses.
// Reference-matched treatment (Phase 28, reversing Phase 12's flat-chrome rule): a
// translucent slate GLASS fill over the live scene via `.ops-glass` — which owns the
// backdrop blur, because a chrome token alone gives translucency with no frost — plus a
// hairline border, a 12px radius, and a compact 34px header row carrying a sentence-case
// title and an optional collapse chevron.
//
// The enter transition lives here rather than in each step panel: every panel in the left
// rail is this component, and each one MOUNTS when its step becomes active (they self-gate
// with an early return), so animating the shell gives the whole HUD the same motion for
// free. There is no exit half — a self-gating panel unmounts before AnimatePresence could
// see it, and faking that would mean moving the step check out of six components to buy a
// fade nobody asked for.

interface PanelProps {
  title: string;
  children: ReactNode;
  /** Right-aligned header slot — a badge, count, filter control, close button. */
  action?: ReactNode;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  className?: string;
  /** Applied to the scrollable body, e.g. a max-height. */
  bodyClassName?: string;
}

export function Panel({
  title,
  children,
  action,
  collapsed,
  onToggleCollapsed,
  className = '',
  bodyClassName = '',
}: PanelProps) {
  const collapsible = typeof onToggleCollapsed === 'function';
  // Honour the OS setting: a panel that slides for someone who asked for no motion is a
  // bug, not a flourish.
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12, scale: 0.985 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`ops-glass pointer-events-auto flex min-h-0 flex-col overflow-hidden rounded-xl border border-chrome-border shadow-[0_16px_40px_rgba(0,0,0,0.45)] ${className}`}
    >
      <div className="flex h-[34px] shrink-0 items-center justify-between gap-2 pr-2 pl-3.5">
        <span className="truncate text-[12.5px] font-semibold text-text-primary">{title}</span>
        <div className="flex shrink-0 items-center gap-1.5">
          {action}
          {collapsible && (
            <button
              type="button"
              onClick={onToggleCollapsed}
              aria-label={collapsed ? `Expand ${title}` : `Collapse ${title}`}
              className="flex h-6 w-6 items-center justify-center rounded text-text-muted transition-colors hover:bg-white/[0.06] hover:text-text-primary"
            >
              <Icon name={collapsed ? 'chevron-down' : 'chevron-up'} size={13} />
            </button>
          )}
        </div>
      </div>
      {!collapsed && (
        <div className={`ops-scroll min-h-0 flex-1 overflow-y-auto border-t border-chrome-border px-3.5 pt-3 pb-3.5 ${bodyClassName}`}>
          {children}
        </div>
      )}
    </motion.div>
  );
}

// Sentence-case micro-label above grouped rows. The reference design uses NO
// uppercase and no letter-spaced tracking anywhere — labels are plain sentence
// case at 10px in the muted tone.
export function PanelSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-3.5 first:mt-0">
      <div className="mb-1.5 text-[10.5px] text-text-muted">{label}</div>
      {children}
    </div>
  );
}

/** Label/value row — the panel's default way to show a single datum. */
export function DataRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-[3px] text-[11.5px]">
      <span className="shrink-0 text-text-muted">{label}</span>
      <span className="truncate text-right font-medium text-text-primary">{value}</span>
    </div>
  );
}
