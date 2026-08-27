'use client';

import { useState } from 'react';

import { Icon } from '@/components/ui/ops/Icon';
import { removeDataset } from '@/lib/data/session';
import { useAppStore } from '@/store';

// Import and remove, on the front page — top right, directly under the time-of-day switch.
//
// The data panel is reachable from the nav rail's Data popover, but the rail is where you
// go once you know the product. This is the airport's front door: the one thing a first
// visitor has to do is give it data, and on an empty airfield that instruction should not
// be two clicks inside a menu.
//
// It sits in the RIGHT PANEL's column, so it stands down whenever that panel owns the
// space — a project is selected, the tower is open, or a story is playing. None of those
// is a moment for a file picker, and the rail still carries the same actions.

export function ImportCard() {
  const setDataPanelOpen = useAppStore((state) => state.setDataPanelOpen);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  const dashboardVisible = useAppStore((state) => state.dashboardVisible);
  const storyMode = useAppStore((state) => state.storyMode);
  const status = useAppStore((state) => state.status);

  // Two-click confirm, the roster's own pattern for a destructive action rather than a
  // window.confirm: removal deletes the browser's only copy of anything edited here.
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (selectedFlightId || dashboardVisible || storyMode) return null;

  const loaded = status === 'ready';

  const remove = async () => {
    setBusy(true);
    try {
      await removeDataset();
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <div className="pointer-events-none absolute top-14 right-3 z-30 w-[210px]">
      <div className="ops-glass pointer-events-auto rounded-xl border border-chrome-border p-3 shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
        <div className="mb-2 text-[10.5px] text-text-muted">
          {loaded ? 'Dataset' : 'Import'}
        </div>

        <button
          type="button"
          data-import-card
          onClick={() => {
            setConfirming(false);
            setDataPanelOpen(true);
          }}
          className="flex w-full items-center gap-2 rounded px-1.5 py-[5px] text-[11.5px] text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-text-primary"
        >
          <Icon name="upload" size={12} className="shrink-0 text-text-faint" />
          {loaded ? 'Replace workbook…' : 'Workbook or CSV…'}
        </button>

        {loaded && !confirming && (
          <button
            type="button"
            data-remove-dataset
            onClick={() => setConfirming(true)}
            className="mt-0.5 flex w-full items-center gap-2 rounded px-1.5 py-[5px] text-[11.5px] text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-brand-coral"
          >
            <Icon name="trash" size={12} className="shrink-0 text-text-faint" />
            Remove dataset
          </button>
        )}

        {loaded && confirming && (
          <div className="mt-1 rounded-md bg-brand-coral/10 p-1.5">
            <p className="px-0.5 pb-1.5 text-[10.5px] leading-snug text-text-secondary">
              Empties the airport and deletes this browser&rsquo;s copy. Download the
              workbook first if you have made changes.
            </p>
            <div className="flex gap-1">
              <button
                type="button"
                disabled={busy}
                data-remove-dataset-confirm
                onClick={() => void remove()}
                className="flex-1 rounded px-1.5 py-[5px] text-[11px] font-medium text-brand-coral transition-colors hover:bg-brand-coral/15 disabled:opacity-50"
              >
                {busy ? 'Removing…' : 'Remove'}
              </button>
              <button
                type="button"
                disabled={busy}
                data-remove-dataset-cancel
                onClick={() => setConfirming(false)}
                className="flex-1 rounded px-1.5 py-[5px] text-[11px] text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-text-primary disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
