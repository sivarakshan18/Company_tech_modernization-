'use client';

// The tab strip for the right contextual panel (Phase 28). Controlled — the active tab
// lives in the store (uiOverlaySlice.rightPanelTab) rather than in component state,
// because the story sequencer and the panel's own actions both need to steer it, and two
// owners of one selection drift.
//
// Hand-rolled rather than pulled from a headless library: this is one row of buttons with
// an underline, and the repo has no component-library dependency to justify adding one.

interface TabItem<T extends string> {
  id: T;
  label: string;
  /** Optional right-hand count, e.g. Team · 4. Rendered in the mono face. */
  count?: number;
}

interface TabsProps<T extends string> {
  items: readonly TabItem<T>[];
  active: T;
  onSelect: (id: T) => void;
  /** Accessible name for the tablist, e.g. "Project detail". */
  label: string;
}

export function Tabs<T extends string>({ items, active, onSelect, label }: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="ops-scroll flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-chrome-border px-1.5"
    >
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            data-panel-tab={item.id}
            data-active={isActive || undefined}
            onClick={() => onSelect(item.id)}
            className={`relative shrink-0 px-2 py-2 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
              isActive
                ? 'text-text-primary'
                : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {item.label}
            {typeof item.count === 'number' && (
              <span className="ml-1 font-mono text-[10px] text-text-faint tabular-nums">
                {item.count}
              </span>
            )}
            {/* The underline is a sibling element rather than a border on the button, so
                it can sit flush over the strip's own bottom border instead of stacking
                two 1px lines. */}
            <span
              aria-hidden
              className={`absolute inset-x-1 -bottom-px h-[2px] rounded-full transition-opacity ${
                isActive ? 'bg-brand-accent opacity-100' : 'opacity-0'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
