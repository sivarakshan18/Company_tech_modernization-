'use client';

import type { ReactNode } from 'react';

import { Icon, type IconName } from './Icon';

// The 3D-anchored callout — the reference interface's signature element: a
// near-black card tethered to a point in the scene by a small solid triangle tail,
// carrying a title, an icon/metric meta row, an optional note, and a white CTA.
//
// Rendered *inside* drei's <Html>, so it is DOM (crisp text, real hover targets)
// positioned by the 3D scene. Keep it presentational — all data and callbacks are
// passed in, so this never reaches into Zustand or Three.js itself.

export interface CalloutMeta {
  icon: IconName;
  value: string;
  color?: string;
}

interface SceneCalloutProps {
  title: string;
  meta?: CalloutMeta[];
  noteLabel?: string;
  note?: string;
  action?: { label: string; onClick: () => void };
  /** Emphasised outline — used for the hovered or selected anchor. */
  active?: boolean;
  accent?: string;
  children?: ReactNode;
}

/**
 * Compact anchor chip for the non-focused objects in a scene — the reference's
 * small event card: a coloured status dot over a bold headline, then an
 * avatar/identity row underneath. Hovering promotes it to the full SceneCallout.
 */
export function SceneMiniCard({
  title,
  identity,
  subtitle,
  accent,
  badge,
  status,
  onPointerEnter,
  onPointerLeave,
  onClick,
}: {
  title: string;
  /** Person or owner shown on the identity row — rendered as initials. */
  identity: string;
  subtitle: string;
  accent: string;
  /** Gate code, shown as a leading tile — the reference's "A1 ·" prefix. */
  badge?: string;
  /** Status wording, shown in the accent colour under the title. */
  status?: string;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  onClick?: () => void;
}) {
  return (
    // The 3D aircraft are small on screen and awkward to hit, so the card itself
    // is the hover/click target that focuses its object.
    <div className="relative w-[152px] select-none">
      <div
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onClick={onClick}
        className="flex cursor-pointer items-start gap-1.5 rounded-lg bg-chrome-callout px-2 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.6)] transition-shadow hover:shadow-[0_0_0_1px_rgba(255,255,255,0.16),0_10px_28px_rgba(0,0,0,0.6)]"
      >
        {badge && (
          <span
            className="mt-[1px] shrink-0 rounded px-1 py-[1px] font-mono text-[9px] leading-[1.3] font-bold"
            style={{ color: accent, backgroundColor: `${accent}26` }}
          >
            {badge}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[10px] font-semibold text-text-primary">{title}</span>
          {status ? (
            <span className="mt-[1px] flex items-center gap-1">
              <span
                className="h-[5px] w-[5px] shrink-0 rounded-full"
                style={{ backgroundColor: accent }}
              />
              <span className="truncate font-mono text-[8.5px] tabular-nums" style={{ color: accent }}>
                {subtitle}
              </span>
              <span className="truncate text-[8.5px] text-text-faint">{status}</span>
            </span>
          ) : (
            <span className="mt-1 flex items-center gap-1.5">
              <span className="flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full bg-chrome-raised text-[7px] font-bold text-text-secondary">
                {initialsOf(identity)}
              </span>
              <span className="min-w-0 leading-[1.2]">
                <span className="block truncate text-[9px] text-text-secondary">{identity}</span>
                <span className="block truncate font-mono text-[8.5px] text-text-faint tabular-nums">
                  {subtitle}
                </span>
              </span>
            </span>
          )}
        </span>
      </div>
      {/* Same solid triangle tail as the full callout — every anchored card in the
          reference is tethered to its point, not floating beside it. */}
      <span
        className="absolute -bottom-[6px] left-1/2 h-0 w-0 -translate-x-1/2"
        style={{
          borderLeft: '5px solid transparent',
          borderRight: '5px solid transparent',
          borderTop: '6px solid var(--color-chrome-callout)',
        }}
      />
    </div>
  );
}

export function SceneCallout({
  title,
  meta = [],
  noteLabel,
  note,
  action,
  active = false,
  accent = 'var(--color-brand-accent)',
  children,
}: SceneCalloutProps) {
  return (
    <div className="relative w-[214px] select-none">
      {/* Opaque (not translucent) so the card stays legible over arbitrary scene
          content; borderless by design — depth comes from the drop shadow. */}
      <div
        className="rounded-xl bg-chrome-callout p-3 shadow-[0_10px_28px_rgba(0,0,0,0.6)] transition-shadow"
        style={active ? { boxShadow: `0 0 0 1.5px ${accent}, 0 10px 28px rgba(0,0,0,0.6)` } : undefined}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11.5px] leading-tight font-semibold text-text-primary">{title}</span>
          <Icon name="move" size={13} className="mt-[2px] shrink-0 text-text-muted" />
        </div>

        {meta.length > 0 && (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            {meta.map((item, index) => (
              <span
                key={index}
                className="flex items-center gap-1 text-[10px]"
                style={{ color: item.color ?? 'var(--color-text-muted)' }}
              >
                <Icon name={item.icon} size={11} />
                {item.value}
              </span>
            ))}
          </div>
        )}

        {children && <div className="mt-2.5">{children}</div>}

        {note && (
          <div className="mt-2.5">
            {noteLabel && <div className="text-[9.5px] text-text-muted">{noteLabel}</div>}
            <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#e4e6e8]">{note}</p>
          </div>
        )}

        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="mt-2 h-[24px] w-full rounded-md bg-white text-[10.5px] font-semibold text-chrome-callout transition-colors hover:bg-white/90"
          >
            {action.label}
          </button>
        )}
      </div>

      {/* Solid triangle tail pointing straight down at the anchored object — the
          tail alone does the tethering, there is no connector line. */}
      <span
        className="absolute -bottom-[7px] left-1/2 h-0 w-0 -translate-x-1/2"
        style={{
          borderLeft: '6px solid transparent',
          borderRight: '6px solid transparent',
          borderTop: '7px solid var(--color-chrome-callout)',
        }}
      />
    </div>
  );
}

function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/**
 * The exploded-view part label — bracket-cornered, mono, tethered by a dot.
 *
 * Styled after the reference breakdown footage in flight_breakdown/: four corner brackets
 * rather than a full border, a near-black translucent ground, and a small terminal dot
 * where the label meets its part's leader line. The corners are drawn as one element's
 * four borders with the middles masked by the background, which is cheaper than four
 * absolutely-positioned rules and does not drift when the text reflows.
 *
 * Sentence case, deliberately: the reference sets these in caps, and this repo's
 * convention is that nothing in components/ is uppercase or letter-spaced.
 */
export function ScenePartLabel({
  title,
  detail,
  accent,
  active = false,
}: {
  title: string;
  detail?: string;
  accent: string;
  active?: boolean;
}) {
  return (
    <div className="relative select-none whitespace-nowrap px-2 py-1">
      {/* The four brackets. Each corner is a box with only two of its borders drawn. */}
      {(
        [
          ['top-0 left-0', 'border-t border-l'],
          ['top-0 right-0', 'border-t border-r'],
          ['bottom-0 left-0', 'border-b border-l'],
          ['bottom-0 right-0', 'border-b border-r'],
        ] as const
      ).map(([corner, sides]) => (
        <span
          key={corner}
          aria-hidden
          className={`absolute h-[7px] w-[7px] ${corner} ${sides}`}
          style={{ borderColor: accent, opacity: active ? 1 : 0.75 }}
        />
      ))}
      <span
        className="block rounded-[3px] px-1.5 py-[3px]"
        style={{ backgroundColor: active ? 'rgba(6,10,16,0.92)' : 'rgba(6,10,16,0.78)' }}
      >
        <span
          className="block font-mono text-[10px] leading-tight font-semibold"
          style={{ color: active ? '#ffffff' : accent }}
        >
          {title}
        </span>
        {detail && (
          <span className="block font-mono text-[8.5px] leading-tight text-text-faint">
            {detail}
          </span>
        )}
      </span>
      {/* The terminal: where the DOM label meets the part's 3D leader line. */}
      <span
        aria-hidden
        className="absolute top-1/2 -left-[3px] h-[5px] w-[5px] -translate-y-1/2 rounded-full"
        style={{ backgroundColor: accent }}
      />
    </div>
  );
}
