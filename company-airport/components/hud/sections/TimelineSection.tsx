'use client';

import { Section, formatDate, isLate } from '@/components/hud/sections/shared';
import { StatusDot } from '@/components/ui/ops/Primitives';
import { FLIGHT_STATUS_COLOR, FLIGHT_STATUS_LABEL } from '@/lib/hud/flightStatus';
import { journeyBandLabel } from '@/lib/three/departureLayout';
import { PALETTE } from '@/lib/three/palette';
import type { Flight } from '@/types';

// The delivery timeline: start, every real status transition in between, then target and
// the AI service's predicted date.
//
// The milestones are ProjectStatusHistory rows — the append-only audit trail the API has
// been writing since Phase 8 and which nothing had ever read. They are the one part of
// this panel that is genuinely a record rather than a derivation, so nothing here is
// invented: a project with no transitions yet shows exactly that.

export function TimelineSection({ flight }: { flight: Flight }) {
  const late = flight.eta ? isLate(flight.eta, flight.targetDate) : false;
  const statusColor = FLIGHT_STATUS_COLOR[flight.status];

  return (
    <div>
      <Section title="Journey">
        <div className="mb-2 flex items-baseline justify-between">
          <span className="text-[10.5px] text-text-muted">{journeyBandLabel(flight.progressPct)}</span>
          <span className="font-mono text-[13px] font-semibold text-text-primary tabular-nums">
            {Math.round(flight.progressPct)}%
          </span>
        </div>
        {/* Position on the track is completion — the same quantity that sets how far along
            its route the aircraft physically sits. */}
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${Math.min(100, Math.max(0, flight.progressPct))}%`,
              backgroundColor: statusColor,
            }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[9.5px] text-text-faint">
          <span>Start</span>
          <span>Destination</span>
        </div>
      </Section>

      <Section title="Milestones">
        <ol className="flex flex-col">
          <Milestone
            color={PALETTE.titanium}
            label="Project started"
            date={formatDate(flight.startDate)}
          />
          {flight.statusHistory.map((entry, index) => (
            <Milestone
              key={`${entry.changedAt}-${index}`}
              color={FLIGHT_STATUS_COLOR[entry.status]}
              label={FLIGHT_STATUS_LABEL[entry.status]}
              date={formatDate(entry.changedAt)}
              note={entry.note}
              by={entry.changedBy}
            />
          ))}
          {flight.statusHistory.length === 0 && (
            <li className="py-1.5 pl-5 text-[10.5px] text-text-muted">
              No status changes recorded yet.
            </li>
          )}
          <Milestone
            color={PALETTE.titanium}
            label="Target delivery"
            date={formatDate(flight.targetDate)}
            dashed
          />
          {flight.eta && (
            <Milestone
              color={late ? PALETTE.coral : PALETTE.emerald}
              label={late ? 'Predicted delivery — after target' : 'Predicted delivery'}
              date={formatDate(flight.eta)}
              note="Forecast by the delivery model, refreshed every 30 minutes."
              dashed
              last
            />
          )}
        </ol>
      </Section>
    </div>
  );
}

function Milestone({
  color,
  label,
  date,
  note,
  by,
  dashed = false,
  last = false,
}: {
  color: string;
  label: string;
  date: string;
  note?: string | null;
  by?: string | null;
  dashed?: boolean;
  last?: boolean;
}) {
  return (
    <li className="relative flex gap-2.5 pb-2.5 last:pb-0">
      {/* The connector runs from this dot to the next one, so the final entry omits it. */}
      {!last && (
        <span
          aria-hidden
          className="absolute top-[9px] bottom-0 left-[3px] w-px"
          style={{
            backgroundColor: dashed ? 'transparent' : 'var(--color-chrome-border)',
            backgroundImage: dashed
              ? 'linear-gradient(to bottom, var(--color-chrome-border) 50%, transparent 50%)'
              : undefined,
            backgroundSize: dashed ? '1px 5px' : undefined,
          }}
        />
      )}
      <span className="relative mt-[5px] shrink-0">
        <StatusDot color={color} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[11.5px] font-medium text-text-primary">{label}</span>
          <span className="shrink-0 font-mono text-[10px] text-text-muted tabular-nums">{date}</span>
        </span>
        {note && (
          <span className="mt-0.5 block text-[10px] leading-snug text-text-faint">{note}</span>
        )}
        {by && <span className="block text-[10px] text-text-faint">Changed by {by}</span>}
      </span>
    </li>
  );
}
