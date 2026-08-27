'use client';

import { useMemo, useState } from 'react';

import { Icon } from '@/components/ui/ops/Icon';
import { Chip } from '@/components/ui/ops/Primitives';
import { PALETTE } from '@/lib/three/palette';
import { useAppStore } from '@/store';
import type { Feature, FeatureReusability } from '@/types';

// The Feature Hangar — the reusable-capability catalog.
//
// This is the one part of the airport that is about NOT building something. A team about
// to write fingerprint auth should be able to find the project that already shipped it and
// the person to ask, which is why every row leads with the source project and its owner
// rather than with the technology.
//
// Rendered as a centred overlay rather than a left-rail panel because searching a catalog
// wants width, and because it is reachable from two places (the toolbar and the Control
// Tower's feature-reuse card) rather than belonging to one step.

const REUSABILITY_LABEL: Record<FeatureReusability, string> = {
  ReadyForReuse: 'Ready for reuse',
  NeedsAdaptation: 'Needs adaptation',
  Internal: 'Internal only',
};

const REUSABILITY_COLOR: Record<FeatureReusability, string> = {
  ReadyForReuse: PALETTE.emerald,
  NeedsAdaptation: PALETTE.amber,
  Internal: PALETTE.slate,
};

export function FeatureLibraryPanel() {
  const open = useAppStore((state) => state.featureLibraryOpen);
  const setOpen = useAppStore((state) => state.setFeatureLibraryOpen);
  const featureOrder = useAppStore((state) => state.featureOrder);
  const featuresById = useAppStore((state) => state.features);

  const [query, setQuery] = useState('');

  // Derived in the component body, never in a selector — see CLAUDE.md's Zustand gotcha.
  const features = useMemo(
    () => featureOrder.map((id) => featuresById[id]).filter((feature): feature is Feature => Boolean(feature)),
    [featureOrder, featuresById],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return features;
    // Searching the technologies as well as the text is the point: "who has done anything
    // with Vault?" is the question a team actually arrives with.
    return features.filter((feature) =>
      [
        feature.name,
        feature.description ?? '',
        feature.projectName,
        feature.owner?.name ?? '',
        feature.owner?.team ?? '',
        ...feature.technologies.map((technology) => `${technology.name} ${technology.version}`),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [features, query]);

  if (!open) return null;

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-start justify-center bg-black/50 px-4 pt-16 pb-16 backdrop-blur-sm">
      <div className="flex max-h-full w-full max-w-[720px] flex-col overflow-hidden rounded-xl border border-chrome-border bg-chrome-panel shadow-[0_24px_64px_rgba(0,0,0,0.7)]">
        <header className="flex items-center justify-between gap-3 border-b border-chrome-border px-4 py-3">
          <div>
            <h2 className="text-[14px] font-semibold text-text-primary">Feature hangar</h2>
            <p className="text-[11px] text-text-muted">
              Capabilities this company has already built — find one before building it again.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close feature hangar"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-text-muted transition-colors hover:bg-white/[0.06] hover:text-text-primary"
          >
            <Icon name="close" size={14} />
          </button>
        </header>

        <div className="border-b border-chrome-border px-4 py-2.5">
          <label className="flex items-center gap-2 rounded-md bg-chrome-inset px-2.5 py-1.5">
            <Icon name="search" size={13} className="shrink-0 text-text-muted" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by capability, project, team or technology"
              className="w-full bg-transparent text-[12px] text-text-primary placeholder:text-text-muted focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="shrink-0 text-text-muted transition-colors hover:text-text-primary"
              >
                <Icon name="close" size={12} />
              </button>
            )}
          </label>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          <ul className="flex flex-col divide-y divide-white/[0.05]">
            {results.map((feature) => (
              <li key={feature.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-medium text-text-primary">{feature.name}</div>
                    {feature.description && (
                      <p className="mt-0.5 text-[11px] leading-snug text-text-secondary">
                        {feature.description}
                      </p>
                    )}
                  </div>
                  <Chip color={REUSABILITY_COLOR[feature.reusabilityStatus]}>
                    {REUSABILITY_LABEL[feature.reusabilityStatus]}
                  </Chip>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-text-muted">
                  <span className="flex items-center gap-1">
                    <Icon name="plane" size={11} />
                    {feature.projectName}
                  </span>
                  {feature.owner && (
                    <span className="flex items-center gap-1" title={feature.owner.email}>
                      <Icon name="users" size={11} />
                      {feature.owner.name} · {feature.owner.team}
                    </span>
                  )}
                  {feature.docUrl && (
                    <a
                      href={feature.docUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-brand-accent transition-colors hover:underline"
                    >
                      <Icon name="board" size={11} />
                      Documentation
                    </a>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap gap-1">
                  {feature.technologies.map((technology) => (
                    <Chip key={technology.id}>
                      {technology.name} {technology.version}
                    </Chip>
                  ))}
                </div>
              </li>
            ))}
          </ul>

          {results.length === 0 && (
            <p className="py-6 text-center text-[11.5px] text-text-muted">
              {features.length === 0
                ? 'No capabilities have been catalogued yet.'
                : `Nothing matches "${query}". Try a technology name, a team, or a broader term.`}
            </p>
          )}
        </div>

        <footer className="border-t border-chrome-border px-4 py-2 text-[10.5px] text-text-muted">
          {results.length} of {features.length} capabilities
        </footer>
      </div>
    </div>
  );
}
