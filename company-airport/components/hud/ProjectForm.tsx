'use client';

import { useState } from 'react';

import { Icon } from '@/components/ui/ops/Icon';
import { OpsButton, StatusDot } from '@/components/ui/ops/Primitives';
import { FIELD, LABEL, OPTION_BG } from '@/components/hud/formStyles';
import { createProject, type ProjectFeatureInput } from '@/lib/api/mutations';
import { peekDataset } from '@/lib/data/current';
import { buildApiCapabilities } from '@/lib/data/repository';
import { emptyDataset } from '@/lib/data/schema';
import { PALETTE } from '@/lib/three/palette';
import { SceneStep, useAppStore } from '@/store';

// The create-project form — what the apron's "+" gate opens.
//
// A modal over the scene (the Feature Hangar's chrome), NOT a permanent dashboard: it
// exists only while a project is being created and leaves nothing behind. On success the
// store is refreshed (hydrate + seatCast inside createProject), the new aircraft taxis
// onto the stand the "+" occupied, and the camera goes to the new flight's detail panel —
// which shows the amber "Assignment required" state that leads into check-in.
//
// Field discipline, stated in the UI rather than silently applied: required skills and
// risks are DERIVED from the chosen stack (never hand-entered), delivery health is
// computed by the AI service after creation, and the project code is server-generated.

/** Raw ProjectStatus values — the wire vocabulary, not the Flight-status relabels. */
const STATUS_OPTIONS = ['Planning', 'OnTrack', 'AtRisk', 'Delayed', 'Active'] as const;
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical'] as const;

interface CapabilityOption {
  id: string;
  name: string;
}

interface FeatureDraft {
  name: string;
  description: string;
  technologyIds: string[];
}

export function ProjectForm() {
  const open = useAppStore((state) => state.createProjectOpen);
  const setOpen = useAppStore((state) => state.setCreateProjectOpen);
  const technologies = useAppStore((state) => state.technologies);
  const employees = useAppStore((state) => state.employees);
  const employeeOrder = useAppStore((state) => state.employeeOrder);
  const flights = useAppStore((state) => state.flights);
  const selectFlight = useAppStore((state) => state.selectFlight);
  const goToStep = useAppStore((state) => state.goToStep);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [capabilityId, setCapabilityId] = useState('');
  const [managerId, setManagerId] = useState('');
  const [status, setStatus] = useState<string>('Planning');
  const [priority, setPriority] = useState<string>('Medium');
  const [criticality, setCriticality] = useState(3);
  const [startDate, setStartDate] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [completionPct, setCompletionPct] = useState('0');
  const [techIds, setTechIds] = useState<string[]>([]);
  const [teamIds, setTeamIds] = useState<string[]>([]);
  const [features, setFeatures] = useState<FeatureDraft[]>([]);
  // Read straight from the loaded dataset in the body, not fetched into state by an effect.
  // This used to `fetch('/api/business-capabilities')` — a route handler that proxied to
  // NestJS and no longer exists. Its failure path was `.catch(() => {})`, so after the
  // backend went away the picker would simply have been empty with nothing logged.
  const capabilities: CapabilityOption[] = open ? buildApiCapabilities(peekDataset() ?? emptyDataset()) : [];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  // Derived in the body, never inside a selector (the reference-identity gotcha), and
  // sorted for a stable checklist. There is no technologyOrder in the store.
  const technologyList = Object.values(technologies).sort((a, b) =>
    `${a.name} ${a.version}`.localeCompare(`${b.name} ${b.version}`),
  );

  const pct = Number.parseFloat(completionPct);
  const complete =
    name.trim().length > 0 &&
    startDate.length > 0 &&
    targetDate.length > 0 &&
    Date.parse(targetDate) >= Date.parse(startDate) &&
    Number.isFinite(pct) &&
    pct >= 0 &&
    pct <= 100;

  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((entry) => entry !== id) : [...list, id];

  const close = () => {
    if (!busy) setOpen(false);
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const featureInputs: ProjectFeatureInput[] = features
        .filter((feature) => feature.name.trim().length > 0)
        .map((feature) => ({
          name: feature.name.trim(),
          description: feature.description.trim() || undefined,
          // Only links to technologies the project actually carries survive.
          technologyIds: feature.technologyIds.filter((id) => techIds.includes(id)),
        }));
      const id = await createProject({
        name: name.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        startDate,
        targetDate,
        businessCriticalityRating: criticality,
        completionPct: pct,
        businessCapabilityId: capabilityId || null,
        projectManagerId: managerId || null,
        technologyIds: techIds,
        teamEmployeeIds: teamIds,
        features: featureInputs,
      });
      setOpen(false);
      // The refreshed store already contains the new flight; select it and fly there.
      selectFlight(id);
      goToStep(SceneStep.SelectFlight);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Create failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      data-create-project-form
      className="pointer-events-auto absolute inset-0 z-30 flex items-start justify-center bg-black/50 px-4 pt-16 pb-10 backdrop-blur-sm"
    >
      <div className="flex max-h-full w-full max-w-[720px] flex-col overflow-hidden rounded-xl border border-chrome-border bg-chrome-panel shadow-[0_24px_64px_rgba(0,0,0,0.7)]">
        <header className="flex items-center justify-between gap-3 border-b border-chrome-border px-4 py-3">
          <div>
            <h2 className="text-[14px] font-semibold text-text-primary">New project</h2>
            <p className="text-[11px] text-text-muted">
              A new flight for the fleet — its code is generated, and delivery health is
              computed by the AI service after creation.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close create project"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-text-muted transition-colors hover:bg-white/[0.06] hover:text-text-primary"
          >
            <Icon name="close" size={14} />
          </button>
        </header>

        <div className="ops-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {error && (
            <div
              className="mb-3 rounded-md px-2.5 py-2 text-[11px]"
              style={{ color: PALETTE.coral, backgroundColor: `${PALETTE.coral}1F` }}
            >
              {error}
            </div>
          )}

          {/* ── Basics ─────────────────────────────────────────────────────── */}
          <div className="mb-1.5 text-[10.5px] text-text-muted">Basics</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <label className={LABEL} htmlFor="prj-name">
                Name
              </label>
              <input
                id="prj-name"
                className={FIELD}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Customer Portal Rebuild"
              />
            </div>
            <div className="col-span-2">
              <label className={LABEL} htmlFor="prj-desc">
                Description
              </label>
              <textarea
                id="prj-desc"
                className={`${FIELD} h-14 resize-none py-1.5`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What this project delivers, in a sentence or two."
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="prj-capability">
                Business capability
              </label>
              <select
                id="prj-capability"
                className={FIELD}
                value={capabilityId}
                onChange={(event) => setCapabilityId(event.target.value)}
              >
                <option value="" className={OPTION_BG}>
                  None
                </option>
                {capabilities.map((capability) => (
                  <option key={capability.id} value={capability.id} className={OPTION_BG}>
                    {capability.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL} htmlFor="prj-manager">
                Project manager
              </label>
              <select
                id="prj-manager"
                className={FIELD}
                value={managerId}
                onChange={(event) => setManagerId(event.target.value)}
              >
                <option value="" className={OPTION_BG}>
                  Unassigned
                </option>
                {employeeOrder.map((id) => (
                  <option key={id} value={id} className={OPTION_BG}>
                    {employees[id]?.name ?? id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL} htmlFor="prj-status">
                Status
              </label>
              <select
                id="prj-status"
                className={FIELD}
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                {STATUS_OPTIONS.map((value) => (
                  <option key={value} value={value} className={OPTION_BG}>
                    {value === 'OnTrack' ? 'On track' : value === 'AtRisk' ? 'At risk' : value}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL} htmlFor="prj-priority">
                Priority
              </label>
              <select
                id="prj-priority"
                className={FIELD}
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
              >
                {PRIORITY_OPTIONS.map((value) => (
                  <option key={value} value={value} className={OPTION_BG}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <span className={LABEL}>Business criticality</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`Criticality ${value}`}
                    onClick={() => setCriticality(value)}
                    className="flex h-6 w-6 items-center justify-center rounded transition-colors hover:bg-white/[0.06]"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          value <= criticality ? 'var(--color-brand-amber)' : 'rgba(255,255,255,0.14)',
                      }}
                    />
                  </button>
                ))}
                <span className="ml-1 text-[10.5px] text-text-muted tabular-nums">{criticality}/5</span>
              </div>
            </div>
          </div>

          {/* ── Schedule ───────────────────────────────────────────────────── */}
          <div className="mt-4 mb-1.5 text-[10.5px] text-text-muted">Schedule</div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={LABEL} htmlFor="prj-start">
                Start date
              </label>
              <input
                id="prj-start"
                type="date"
                className={FIELD}
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="prj-target">
                Target date
              </label>
              <input
                id="prj-target"
                type="date"
                className={FIELD}
                value={targetDate}
                onChange={(event) => setTargetDate(event.target.value)}
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="prj-pct">
                Completion %
              </label>
              <input
                id="prj-pct"
                className={FIELD}
                inputMode="numeric"
                value={completionPct}
                onChange={(event) => setCompletionPct(event.target.value)}
              />
            </div>
          </div>

          {/* ── Stack ──────────────────────────────────────────────────────── */}
          <div className="mt-4 mb-1.5 flex items-baseline justify-between">
            <span className="text-[10.5px] text-text-muted">Technology stack · {techIds.length}</span>
            <span className="text-[10px] text-text-faint">
              Required skills are derived from the stack
            </span>
          </div>
          <div className="flex max-h-32 flex-wrap gap-1 overflow-y-auto rounded-md bg-white/[0.02] p-2 ring-1 ring-inset ring-chrome-border">
            {technologyList.map((technology) => {
              const id = technology.id;
              const picked = techIds.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTechIds((current) => toggle(current, id))}
                  title={`${technology.name} ${technology.version}`}
                  className="rounded border px-1.5 py-[2px] text-[10.5px] transition-colors"
                  style={{
                    color: picked ? 'var(--color-brand-accent)' : 'var(--color-text-secondary)',
                    borderColor: picked ? 'var(--color-brand-accent)' : 'var(--color-chrome-border)',
                    backgroundColor: picked ? 'rgba(0,229,255,0.08)' : 'transparent',
                  }}
                >
                  {technology.name} {technology.version}
                </button>
              );
            })}
          </div>

          {/* ── Team ───────────────────────────────────────────────────────── */}
          <div className="mt-4 mb-1.5 flex items-baseline justify-between">
            <span className="text-[10.5px] text-text-muted">Team · {teamIds.length}</span>
            <span className="text-[10px] text-text-faint">
              Leave empty to staff later — the aircraft will show Assignment required
            </span>
          </div>
          <div className="flex max-h-32 flex-wrap gap-1 overflow-y-auto rounded-md bg-white/[0.02] p-2 ring-1 ring-inset ring-chrome-border">
            {employeeOrder.map((id) => {
              const employee = employees[id];
              if (!employee) return null;
              const picked = teamIds.includes(id);
              const elsewhere =
                employee.assignedFlightId !== null ? flights[employee.assignedFlightId]?.name : null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTeamIds((current) => toggle(current, id))}
                  title={
                    elsewhere
                      ? `On ${elsewhere} — assigning moves them`
                      : employee.readyToBoard
                        ? 'Available for assignment'
                        : 'Not marked available'
                  }
                  className="flex items-center gap-1.5 rounded border px-1.5 py-[2px] text-[10.5px] transition-colors"
                  style={{
                    color: picked ? 'var(--color-brand-accent)' : 'var(--color-text-secondary)',
                    borderColor: picked ? 'var(--color-brand-accent)' : 'var(--color-chrome-border)',
                    backgroundColor: picked ? 'rgba(0,229,255,0.08)' : 'transparent',
                  }}
                >
                  <StatusDot
                    color={
                      elsewhere ? PALETTE.amber : employee.readyToBoard ? PALETTE.emerald : PALETTE.coral
                    }
                  />
                  {employee.name}
                  {elsewhere && <span className="text-[9.5px] text-brand-amber">on {elsewhere}</span>}
                </button>
              );
            })}
          </div>

          {/* ── Features ───────────────────────────────────────────────────── */}
          <div className="mt-4 mb-1.5 flex items-center justify-between">
            <span className="text-[10.5px] text-text-muted">Features · {features.length}</span>
            <OpsButton
              variant="ghost"
              className="h-6 px-2 text-[10.5px]"
              onClick={() => setFeatures((current) => [...current, { name: '', description: '', technologyIds: [] }])}
            >
              <Icon name="close" size={10} className="rotate-45" />
              Add feature
            </OpsButton>
          </div>
          {features.map((feature, index) => (
            <div
              key={index}
              className="mb-2 rounded-md bg-white/[0.02] p-2 ring-1 ring-inset ring-chrome-border"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  className={FIELD}
                  value={feature.name}
                  placeholder="Feature name"
                  aria-label={`Feature ${index + 1} name`}
                  onChange={(event) =>
                    setFeatures((current) =>
                      current.map((entry, i) => (i === index ? { ...entry, name: event.target.value } : entry)),
                    )
                  }
                />
                <div className="flex items-center justify-end gap-2">
                  <input
                    className={FIELD}
                    value={feature.description}
                    placeholder="Description (optional)"
                    aria-label={`Feature ${index + 1} description`}
                    onChange={(event) =>
                      setFeatures((current) =>
                        current.map((entry, i) =>
                          i === index ? { ...entry, description: event.target.value } : entry,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label={`Remove feature ${index + 1}`}
                    onClick={() => setFeatures((current) => current.filter((_, i) => i !== index))}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-text-muted hover:bg-white/[0.06] hover:text-text-primary"
                  >
                    <Icon name="close" size={11} />
                  </button>
                </div>
              </div>
              {techIds.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {techIds.map((techId) => {
                    const technology = technologies[techId];
                    if (!technology) return null;
                    const linked = feature.technologyIds.includes(techId);
                    return (
                      <button
                        key={techId}
                        type="button"
                        onClick={() =>
                          setFeatures((current) =>
                            current.map((entry, i) =>
                              i === index
                                ? { ...entry, technologyIds: toggle(entry.technologyIds, techId) }
                                : entry,
                            ),
                          )
                        }
                        className="rounded border px-1.5 py-[1px] text-[10px]"
                        style={{
                          color: linked ? 'var(--color-brand-accent)' : 'var(--color-text-muted)',
                          borderColor: linked ? 'var(--color-brand-accent)' : 'var(--color-chrome-border)',
                        }}
                      >
                        {technology.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-chrome-border px-4 py-3">
          <span className="text-[10.5px] text-text-muted">
            {complete ? 'The new aircraft will taxi onto the free gate.' : 'Name and valid dates are required.'}
          </span>
          <div className="flex gap-2">
            <OpsButton variant="ghost" onClick={close} disabled={busy}>
              Cancel
            </OpsButton>
            <OpsButton
              variant="solid"
              data-create-project-submit
              disabled={!complete || busy}
              onClick={() => void submit()}
            >
              <Icon name="plane" size={14} />
              {busy ? 'Creating…' : 'Create project'}
            </OpsButton>
          </div>
        </footer>
      </div>
    </div>
  );
}
