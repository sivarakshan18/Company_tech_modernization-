'use client';

import { QualityControl } from '@/components/hud/QualityControl';
import { Icon, type IconName } from '@/components/ui/ops/Icon';
import { buildReport, type ReportName } from '@/lib/data/exports';
import { downloadText } from '@/lib/data/workbookOut';
import { PALETTE } from '@/lib/three/palette';
import { SceneStep, useAppStore } from '@/store';

// The left nav rail — the dashboard's only navigation surface (Phase 28, replacing the
// ten-button step strip in OpsToolbar).
//
// The SceneStep FSM did not go away: it is now the camera-mode machine underneath, and
// every entry here is a goToStep call. That is deliberate — CameraDirector, the departure
// sequence, the tow logic and the de-instancing rules all key on SceneStep, and replacing
// them to change a navigation metaphor would be a rewrite of working machinery.
//
// Four steps are NOT rail entries because they are contextual to a selected project
// (SelectFlight, FlightBreakdown, Optimization, TakeoffDestination). They are reached from
// the right panel's actions and from the story sequencer; while the viewer is in one, the
// rail highlights Fleet, because that is where backing out lands.

interface RailEntry {
  id: string;
  label: string;
  icon: IconName;
  step: SceneStep;
}

const ENTRIES: readonly RailEntry[] = [
  { id: 'overview', label: 'Overview', icon: 'globe', step: SceneStep.OpenAirport },
  { id: 'fleet', label: 'Fleet', icon: 'plane', step: SceneStep.OurFlights },
  { id: 'crew', label: 'Crew', icon: 'users', step: SceneStep.CheckIn },
  { id: 'departures', label: 'Departures', icon: 'board', step: SceneStep.DepartureBoard },
  { id: 'portfolio', label: 'Portfolio', icon: 'route', step: SceneStep.Portfolio },
  { id: 'dashboard', label: 'Dashboard', icon: 'bar-chart', step: SceneStep.ControlTower },
];

/** Contextual modes fold into Fleet for the purpose of the rail's active state. */
const FLEET_MODES = new Set<SceneStep>([
  SceneStep.OurFlights,
  SceneStep.SelectFlight,
  SceneStep.FlightBreakdown,
  SceneStep.Optimization,
  SceneStep.TakeoffDestination,
]);

// The `skill-gaps` CSV is deliberately absent from the MENU: skill-gap reporting was
// removed from the interface, so the product must not offer it. `lib/data/exports.ts` still
// builds it, because it is a report a reporting tool may want and the code is shared with
// the readiness reasons either way.
const REPORTS = [
  { name: 'projects', label: 'Projects' },
  { name: 'technologies', label: 'Technologies' },
  { name: 'features', label: 'Features' },
  { name: 'employee-skills', label: 'Employee skills' },
] as const satisfies readonly { name: ReportName; label: string }[];

export function NavRail() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const goToStep = useAppStore((state) => state.goToStep);
  const isTransitioning = useAppStore((state) => state.isTransitioning);
  const featureLibraryOpen = useAppStore((state) => state.featureLibraryOpen);
  const setFeatureLibraryOpen = useAppStore((state) => state.setFeatureLibraryOpen);
  const setCreateProjectOpen = useAppStore((state) => state.setCreateProjectOpen);
  const setDataPanelOpen = useAppStore((state) => state.setDataPanelOpen);
  // The CSV builders read the loaded dataset, so the export rows are inert until there is
  // one. Disabled rather than hidden: the menu should say what the product can do.
  const dataReady = useAppStore((state) => state.status) === 'ready';
  const railPopover = useAppStore((state) => state.railPopover);
  const setRailPopover = useAppStore((state) => state.setRailPopover);
  const showGateMarkings = useAppStore((state) => state.showGateMarkings);
  const showTaxiwayLights = useAppStore((state) => state.showTaxiwayLights);
  const showSceneAnchors = useAppStore((state) => state.showSceneAnchors);
  const showAtmosphere = useAppStore((state) => state.showAtmosphere);
  const toggleSceneSetting = useAppStore((state) => state.toggleSceneSetting);
  const storyMode = useAppStore((state) => state.storyMode);

  if (storyMode) return null;

  const layers = [
    { key: 'showGateMarkings', label: 'Ground markings', on: showGateMarkings },
    { key: 'showTaxiwayLights', label: 'Airfield lighting', on: showTaxiwayLights },
    { key: 'showSceneAnchors', label: 'Aircraft labels', on: showSceneAnchors },
    { key: 'showAtmosphere', label: 'Atmosphere', on: showAtmosphere },
  ] as const;

  const railButton = (
    key: string,
    label: string,
    icon: IconName,
    active: boolean,
    onClick: () => void,
    extra?: Record<string, unknown>,
  ) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-current={active || undefined}
      data-rail-item={key}
      data-active={active || undefined}
      className={`flex w-full flex-col items-center gap-1 rounded-lg py-2 transition-colors ${
        active
          ? 'bg-brand-accent-soft text-brand-accent'
          : 'text-text-muted hover:bg-white/[0.07] hover:text-text-primary'
      } disabled:cursor-not-allowed disabled:opacity-40`}
      {...extra}
    >
      <Icon name={icon} size={17} />
      <span className="text-[9px] leading-none font-medium">{label}</span>
    </button>
  );

  return (
    <div className="pointer-events-none absolute top-14 bottom-3 left-3 z-30 flex items-start">
      <nav
        className="ops-glass pointer-events-auto flex w-[62px] flex-col gap-0.5 rounded-xl border border-chrome-border p-1.5"
        aria-label="Airport sections"
      >
        {ENTRIES.map((entry) => {
          const active =
            entry.id === 'fleet' ? FLEET_MODES.has(sceneStep) : sceneStep === entry.step;
          return railButton(entry.id, entry.label, entry.icon, active, () => {
            setRailPopover(null);
            goToStep(entry.step);
          });
        })}

        <div className="my-1 h-px bg-chrome-border" />

        {/* New project. The apron's "+" gate is the scenic route to the same form; this is
            the one that does not require finding a spare stand first. */}
        {railButton('create', 'New', 'plus', false, () => {
          setRailPopover(null);
          setCreateProjectOpen(true);
        })}
        {railButton('features', 'Features', 'grid', featureLibraryOpen, () => {
          setRailPopover(null);
          setFeatureLibraryOpen(!featureLibraryOpen);
        })}
        {railButton('reports', 'Data', 'download', railPopover === 'reports', () =>
          setRailPopover(railPopover === 'reports' ? null : 'reports'),
        )}
        {railButton('settings', 'Settings', 'settings', railPopover === 'settings', () =>
          setRailPopover(railPopover === 'settings' ? null : 'settings'),
        )}

        {/* The transition probe. Every other rail control stays live during a camera move
            so the viewer is never locked out; this one is disabled ONLY while a transition
            runs, which is what the headless driver polls to know the scene has settled.
            It also does something real — recentre — so it is not a test-only affordance. */}
        <div className="mt-1 border-t border-chrome-border pt-1">
          {railButton(
            'recenter',
            'Recenter',
            'crosshair',
            false,
            () => {
              const store = useAppStore.getState();
              store.resetPan();
              store.resetZoom();
              store.resetOrbit();
              // Recenter is the "put me back" control; leaving a focus set would make it lie,
              // returning the camera to a framing the user never chose rather than the step's.
              store.clearFocus();
            },
            { disabled: isTransitioning },
          )}
        </div>
      </nav>

      {railPopover === 'reports' && (
        <div className="ops-glass pointer-events-auto ml-2 w-[210px] rounded-xl border border-chrome-border p-3 shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
          <div className="mb-2 text-[10.5px] text-text-muted">Import</div>
          <button
            type="button"
            data-open-data-panel
            onClick={() => {
              setRailPopover(null);
              setDataPanelOpen(true);
            }}
            className="flex w-full items-center gap-2 rounded px-1.5 py-[5px] text-[11.5px] text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-text-primary"
          >
            <Icon name="upload" size={12} className="shrink-0 text-text-faint" />
            Workbook or CSV…
          </button>

          <div className="mt-2.5 mb-2 border-t border-chrome-border pt-2.5 text-[10.5px] text-text-muted">
            Data exports (CSV)
          </div>
          <ul className="flex flex-col gap-0.5">
            {REPORTS.map((report) => (
              <li key={report.name}>
                {/* A button rather than the `<a href download>` this was: there is no
                    endpoint behind it any more, so the bytes are built here and handed to
                    the browser's own download flow as a Blob. Same markup and same
                    `data-report` hook, so the driver did not have to change either. */}
                <button
                  type="button"
                  disabled={!dataReady}
                  data-report={report.name}
                  onClick={() =>
                    downloadText(buildReport(report.name), `${report.name}.csv`, 'text/csv')
                  }
                  className="flex w-full items-center gap-2 rounded px-1.5 py-[5px] text-[11.5px] text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-text-primary disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  <Icon name="download" size={12} className="shrink-0 text-text-faint" />
                  {report.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[10px] leading-[1.5] text-text-faint">
            Extracts of the loaded data, for Power BI and spreadsheets.
          </p>
        </div>
      )}

      {railPopover === 'settings' && (
        <div className="ops-glass pointer-events-auto ml-2 w-[210px] rounded-xl border border-chrome-border p-3 shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
          <div className="mb-1.5 text-[10.5px] text-text-muted">Scene layers</div>
          <ul className="flex flex-col gap-0.5">
            {layers.map((layer) => (
              <li key={layer.key}>
                <button
                  type="button"
                  onClick={() => toggleSceneSetting(layer.key)}
                  data-scene-layer={layer.key}
                  aria-pressed={layer.on}
                  className="flex w-full items-center gap-2 rounded px-1 py-[4px] text-[11.5px] transition-colors hover:bg-white/[0.06]"
                >
                  <span
                    className="flex h-3 w-3 shrink-0 items-center justify-center rounded-[3px] border transition-colors"
                    style={{
                      borderColor: layer.on ? PALETTE.accent : 'rgba(255,255,255,0.22)',
                      backgroundColor: layer.on ? PALETTE.accent : 'transparent',
                    }}
                  >
                    {layer.on && <Icon name="check" size={8} className="text-brand-obsidian" />}
                  </span>
                  <span className="flex-1 truncate text-left text-text-secondary">{layer.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <QualityControl />
        </div>
      )}
    </div>
  );
}
