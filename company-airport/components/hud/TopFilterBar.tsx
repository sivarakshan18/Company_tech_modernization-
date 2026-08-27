'use client';

import { Icon } from '@/components/ui/ops/Icon';
import type { IconName } from '@/components/ui/ops/Icon';
import { PORTFOLIO_FILTERS, portfolioCounts } from '@/lib/hud/projectFilter';
import { SCENE_THEME_LABEL, SCENE_THEME_ORDER } from '@/lib/three/palette';
import type { SceneTheme } from '@/lib/three/palette';
import { useAppStore } from '@/store';

// The dashboard's top strip: the portfolio filter chips, and nothing that does not work.
//
// The reference screen also carries a search field, a notification bell and an account
// avatar. None of them are here, by explicit standing instruction: a control with no
// feature behind it is chrome pretending to be an interface. What IS here — six live
// filter chips, the tour, and the time-of-day switch — all do something.

const THEME_ICON: Record<SceneTheme, IconName> = {
  sunrise: 'sunrise',
  day: 'sun',
  sunset: 'sunset',
  night: 'moon',
};

/** What each theme actually looks like, for the tooltip — the label alone says nothing. */
const THEME_HINT: Record<SceneTheme, string> = {
  sunrise: 'low golden sun from the east, fixtures still half lit',
  day: 'full daylight, every fixture off',
  sunset: 'low sun from the west, warm fixtures, long shadows',
  night: 'the airfield lit by its own lights',
};

export function TopFilterBar() {
  const flights = useAppStore((state) => state.flights);
  const flightOrder = useAppStore((state) => state.flightOrder);
  const portfolioFilter = useAppStore((state) => state.portfolioFilter);
  const setPortfolioFilter = useAppStore((state) => state.setPortfolioFilter);
  const theme = useAppStore((state) => state.theme);
  // The PENDING theme wins the highlight: the control should show what was asked for the
  // instant it is clicked, not lag behind the dissolve that is still fading in over it.
  const pendingTheme = useAppStore((state) => state.pendingTheme);
  const requestTheme = useAppStore((state) => state.requestTheme);
  const isTransitioning = useAppStore((state) => state.isTransitioning);
  const startTour = useAppStore((state) => state.startTour);
  const storyMode = useAppStore((state) => state.storyMode);

  // Derived in the component body, never inside a selector: portfolioCounts returns a
  // fresh object each call, and a selector that does that trips subscribeWithSelector's
  // change detection into an infinite update loop.
  const counts = portfolioCounts(flightOrder, flights);

  if (storyMode) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-12 items-center gap-3 px-3">
      <div className="ops-glass-bar pointer-events-auto flex h-9 shrink-0 items-center gap-2 rounded-[10px] border border-chrome-border px-3">
        <Icon name="plane" size={15} className="text-brand-accent" />
        <span className="text-[12.5px] leading-none font-semibold whitespace-nowrap text-text-primary">
          Airport ops
        </span>
      </div>

      <div
        className="ops-scroll ops-glass-bar pointer-events-auto flex h-9 min-w-0 flex-1 items-center gap-1 overflow-x-auto rounded-[10px] border border-chrome-border px-1.5"
        role="group"
        aria-label="Portfolio filter"
      >
        {PORTFOLIO_FILTERS.map((chip) => {
          const active = portfolioFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setPortfolioFilter(chip.id)}
              aria-pressed={active}
              data-portfolio-filter={chip.id}
              data-active={active || undefined}
              className={`flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-brand-accent-soft text-brand-accent ring-1 ring-inset ring-brand-accent/40'
                  : 'text-text-secondary hover:bg-white/[0.07] hover:text-text-primary'
              }`}
            >
              {chip.color && (
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: chip.color }}
                />
              )}
              {chip.label}
              <span className="font-mono text-[10.5px] text-text-faint tabular-nums">
                {counts[chip.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="ops-glass-bar pointer-events-auto flex h-9 shrink-0 items-center gap-1 rounded-[10px] border border-chrome-border px-1.5">
        <button
          type="button"
          onClick={startTour}
          disabled={isTransitioning}
          data-start-tour
          title="Play the guided airport tour"
          className="flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-medium text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon name="play" size={11} />
          Tour
        </button>
        <span className="mx-0.5 h-4 w-px bg-chrome-border" />

        {/* THE TIME OF DAY. Four peers, in the order the sun actually takes them, replacing
            the sun/moon toggle — with four themes a two-state button would hide two of them
            behind repeat clicks and never say which one is showing.

            It is the filter chips' own active idiom twelve lines above, deliberately: this
            is a segmented control in a bar that already has one, and inventing a second
            look for it would read as a different kind of thing. The label collapses below
            xl so the bar cannot crowd its filters out at 1280px; the icon and the accent
            still say which theme is live at any width.

            requestTheme, never setTheme — ThemeDissolve owns when the swap actually
            happens (see store/types.ts). */}
        <span role="radiogroup" aria-label="Time of day" className="flex items-center gap-1">
          {SCENE_THEME_ORDER.map((option) => {
            const active = (pendingTheme ?? theme) === option;
            const label = SCENE_THEME_LABEL[option];
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={label}
                data-theme-option={option}
                data-active={active || undefined}
                title={`${label} — ${THEME_HINT[option]}`}
                onClick={() => requestTheme(option)}
                className={`flex h-7 items-center gap-1.5 rounded-md px-2 text-[11.5px] font-medium transition-colors ${
                  active
                    ? 'bg-brand-accent-soft text-brand-accent ring-1 ring-inset ring-brand-accent/40'
                    : 'text-text-secondary hover:bg-white/[0.07] hover:text-text-primary'
                }`}
              >
                <Icon name={THEME_ICON[option]} size={13} />
                <span className="hidden xl:inline">{label}</span>
              </button>
            );
          })}
        </span>
      </div>
    </div>
  );
}
