'use client';

import { TIER_SEQUENCE, type QualityTier } from '@/lib/three/quality';
import { useAppStore } from '@/store';

// The tier selector. A real control with real behaviour — the HUD contains only controls
// that do something, so this is a functional switch rather than a settings placeholder.
//
// "Auto" is the default and shows what detection resolved to, because a tier the user
// cannot see is a tier they cannot report a problem about. Picking a tier explicitly
// disables the runtime watchdog for the session and persists — a deliberate choice must
// not be silently overridden four seconds later by a frame-time dip.

const LABEL: Record<QualityTier, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  ultra: 'Ultra',
};

export function QualityControl() {
  const tier = useAppStore((state) => state.qualityTier);
  const auto = useAppStore((state) => state.qualityAuto);
  const detected = useAppStore((state) => state.qualityDetected);
  const setQualityTier = useAppStore((state) => state.setQualityTier);
  const setQualityAuto = useAppStore((state) => state.setQualityAuto);

  return (
    <div data-quality-control className="mt-2">
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[10.5px] text-text-muted">Graphics quality</span>
        {auto && <span className="text-[10px] text-text-faint">Auto — {LABEL[detected].toLowerCase()}</span>}
      </div>
      <div className="flex gap-1">
        <button
          type="button"
          data-quality-tier="auto"
          onClick={setQualityAuto}
          aria-pressed={auto}
          title="Match the machine, and adapt if the frame rate drops"
          className="flex-1 rounded border px-1.5 py-1 text-[10.5px] transition-colors"
          style={{
            color: auto ? 'var(--color-brand-accent)' : 'var(--color-text-secondary)',
            borderColor: auto ? 'var(--color-brand-accent)' : 'var(--color-chrome-border)',
            backgroundColor: auto ? 'rgba(0,229,255,0.08)' : 'transparent',
          }}
        >
          Auto
        </button>
        {TIER_SEQUENCE.map((value) => {
          const active = !auto && value === tier;
          return (
            <button
              key={value}
              type="button"
              data-quality-tier={value}
              onClick={() => setQualityTier(value)}
              aria-pressed={active}
              title={
                value === 'low'
                  ? 'No shadows or effects — for slow machines'
                  : value === 'ultra'
                    ? 'Everything on. Some settings apply after a reload.'
                    : `${LABEL[value]} detail`
              }
              className="flex-1 rounded border px-1.5 py-1 text-[10.5px] transition-colors"
              style={{
                color: active ? 'var(--color-brand-accent)' : 'var(--color-text-secondary)',
                borderColor: active ? 'var(--color-brand-accent)' : 'var(--color-chrome-border)',
                backgroundColor: active ? 'rgba(0,229,255,0.08)' : 'transparent',
              }}
            >
              {LABEL[value]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
