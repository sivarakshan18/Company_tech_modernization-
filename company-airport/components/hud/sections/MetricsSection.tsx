'use client';

import { Bar, Section } from '@/components/hud/sections/shared';
import { READINESS_COLOR, READINESS_LABEL, getReadiness } from '@/lib/hud/readiness';
import { PALETTE } from '@/lib/three/palette';
import type { Flight } from '@/types';

// The health tab — every bar is a real quantity the data layer computed rather than a
// decorative percentage.
//
// EXECUTION VELOCITY WAS REMOVED FROM THIS TAB at the user's request, along with the
// "Why is this project slow?" explanation built from its components. The derivation in
// lib/data/derive/velocity.ts is untouched and still load-bearing — it sets an aircraft's
// speed on the departure and delivery routes — it simply has no panel of its own any more.

export function MetricsSection({ flight }: { flight: Flight }) {
  const readiness = getReadiness(flight);

  return (
    <div>
      <Section title="Delivery">
        <div className="flex flex-col gap-1.5">
          <Bar label="Completion" pct={flight.progressPct} color={PALETTE.accent} />
        </div>
      </Section>

      <Section title="Readiness">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="rounded px-1.5 py-[2px] text-[10.5px] font-medium"
            style={{
              color: READINESS_COLOR[readiness.level],
              backgroundColor: `${READINESS_COLOR[readiness.level]}1F`,
            }}
          >
            {READINESS_LABEL[readiness.level]}
          </span>
        </div>
        <ul className="mt-1.5 flex flex-col gap-1">
          {readiness.reasons.map((reason) => (
            <li key={reason} className="text-[10.5px] leading-snug text-text-secondary">
              {reason}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
