'use client';

import { useMemo, useState } from 'react';

import { ErrorStrip, Section, initialsOf, normalizeSkill } from '@/components/hud/sections/shared';
import { Icon } from '@/components/ui/ops/Icon';
import { OpsButton, StatusDot } from '@/components/ui/ops/Primitives';
import { assignEmployeesToProject, refreshStore, unassignEmployee } from '@/lib/api/mutations';
import { PROFICIENT_AT } from '@/lib/hud/capability';
import { PALETTE } from '@/lib/three/palette';
import { useAppStore } from '@/store';
import type { Flight } from '@/types';

// The crew tab. Two modes, and the STORE FLAG owns which one is up — never local state
// seeded from an effect, because the React Compiler lint rejects setState-in-effect and a
// second local mirror drifts from the flag the rail and the overview both set.
//
// The candidate list is ranked by how much of THIS project's stack a person actually
// covers. That ranking is the whole point: velocity is derived from skill coverage and
// relevant experience, so assigning the right person visibly speeds the aircraft up, and
// assigning a senior stranger does not.

export function TeamSection({ flight }: { flight: Flight }) {
  const employees = useAppStore((state) => state.employees);
  const employeeOrder = useAppStore((state) => state.employeeOrder);
  const flights = useAppStore((state) => state.flights);
  const technologies = useAppStore((state) => state.technologies);
  const assignTeamOpen = useAppStore((state) => state.assignTeamOpen);
  const setAssignTeamOpen = useAppStore((state) => state.setAssignTeamOpen);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  // Required skills ARE the project's technologies — the same derivation the API uses, so
  // the panel can never disagree with the gap it is displaying.
  const requiredSkills = useMemo(
    () =>
      flight.techStack
        .map((mapping) => technologies[mapping.technologyId]?.name)
        .filter((name): name is string => Boolean(name)),
    [flight.techStack, technologies],
  );

  // Seed the checklist when the mode turns on — the sanctioned adjust-state-during-render
  // pattern, not an effect.
  //
  // The seed key carries the FLIGHT ID as well as the flag. Keyed on the flag alone, an
  // open checklist kept the previous project's crew ticked when the viewer selected a
  // different aircraft, and confirming would then have assigned that crew to the wrong
  // project — silently, since the list looks plausible either way.
  const seedKey = assignTeamOpen ? flight.id : null;
  const [seeded, setSeeded] = useState<string | null>(null);
  if (seedKey !== seeded) {
    setSeeded(seedKey);
    if (seedKey) {
      setCheckedIds(flight.teamEmployeeIds);
      setError(null);
    }
  }

  const team = flight.teamEmployeeIds.map((id) => employees[id]).filter(Boolean);

  const required = new Set(requiredSkills.map(normalizeSkill));
  const relevanceOf = (employeeId: string) => {
    const employee = employees[employeeId];
    if (!employee) return 0;
    return employee.skills.filter(
      (skill) => required.has(normalizeSkill(skill.name)) && skill.proficiency >= PROFICIENT_AT,
    ).length;
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      // Re-read rather than patching one row: team changes recompute skill gap, readiness
      // AND velocity, all derived server-side. Refetching is the only way to stay
      // consistent with what the tower and the aircraft believe.
      await refreshStore();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update the team');
    } finally {
      setBusy(false);
    }
  };

  const confirmAssign = () =>
    run(async () => {
      const toAssign = checkedIds.filter((id) => !flight.teamEmployeeIds.includes(id));
      const toRemove = flight.teamEmployeeIds.filter((id) => !checkedIds.includes(id));
      for (const id of toRemove) {
        await unassignEmployee(id);
      }
      if (toAssign.length > 0) {
        // Sequential on purpose: each backend call runs its own transaction that closes
        // the employee's other active assignment.
        await assignEmployeesToProject(flight.id, toAssign);
      }
      setAssignTeamOpen(false);
    });

  if (assignTeamOpen) {
    return (
      <div>
        <p className="mb-2 text-[10.5px] leading-snug text-text-muted">
          Pick the crew for this flight. Assigning someone moves them off their current
          project.
        </p>
        <div className="flex flex-col gap-1">
          {employeeOrder.map((id) => {
            const employee = employees[id];
            if (!employee) return null;
            const checked = checkedIds.includes(id);
            const elsewhere =
              employee.assignedFlightId && employee.assignedFlightId !== flight.id
                ? (flights[employee.assignedFlightId]?.name ?? 'another project')
                : null;
            const relevance = relevanceOf(id);
            return (
              <button
                key={id}
                type="button"
                data-assign-employee={id}
                onClick={() =>
                  setCheckedIds((current) =>
                    checked ? current.filter((entry) => entry !== id) : [...current, id],
                  )
                }
                className="flex items-center gap-2 rounded-md border px-2 py-1.5 text-left transition-colors"
                style={{
                  borderColor: checked ? 'var(--color-brand-accent)' : 'var(--color-chrome-border)',
                  backgroundColor: checked ? 'rgba(0,229,255,0.06)' : 'rgba(255,255,255,0.02)',
                }}
              >
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded border"
                  style={{
                    borderColor: checked
                      ? 'var(--color-brand-accent)'
                      : 'var(--color-chrome-border)',
                    color: 'var(--color-brand-accent)',
                  }}
                >
                  {checked && <Icon name="check" size={10} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11.5px] text-text-primary">
                    {employee.name}
                  </span>
                  <span className="block truncate text-[10px] text-text-muted">
                    {employee.role}
                    {elsewhere ? (
                      <span className="text-brand-amber"> · on {elsewhere}</span>
                    ) : employee.readyToBoard ? (
                      ' · available'
                    ) : (
                      ' · not marked available'
                    )}
                    {relevance > 0 && (
                      <span className="text-brand-emerald"> · covers {relevance}</span>
                    )}
                  </span>
                </span>
                <StatusDot
                  color={
                    elsewhere
                      ? PALETTE.amber
                      : employee.readyToBoard
                        ? PALETTE.emerald
                        : PALETTE.coral
                  }
                />
              </button>
            );
          })}
        </div>
        {error && <ErrorStrip>{error}</ErrorStrip>}
        <div className="mt-3 flex gap-2">
          <OpsButton
            variant="solid"
            data-assign-confirm
            disabled={busy}
            onClick={() => void confirmAssign()}
            className="flex-1"
          >
            <Icon name="users" size={13} />
            {busy ? 'Assigning…' : `Confirm crew · ${checkedIds.length}`}
          </OpsButton>
          <OpsButton variant="ghost" disabled={busy} onClick={() => setAssignTeamOpen(false)}>
            Cancel
          </OpsButton>
        </div>
      </div>
    );
  }

  const candidates = employeeOrder
    .filter((id) => !flight.teamEmployeeIds.includes(id))
    .map((id) => ({ id, relevance: relevanceOf(id) }))
    // Best fit first: the point of this list is to answer "who would help", not to be a
    // roster. Someone covering three of the project's technologies belongs at the top.
    .sort(
      (a, b) =>
        b.relevance - a.relevance ||
        (employees[a.id]?.name ?? '').localeCompare(employees[b.id]?.name ?? ''),
    );

  return (
    <div>
      <Section
        title={`Crew · ${team.length}`}
        action={
          <button
            type="button"
            onClick={() => setAssignTeamOpen(true)}
            data-add-team-member
            className="rounded px-1.5 py-0.5 text-[10px] font-medium text-brand-accent transition-colors hover:bg-brand-accent-soft"
          >
            + Add team member
          </button>
        }
      >
        {team.length === 0 ? (
          <div
            className="flex items-center gap-1.5 rounded-md px-2.5 py-2 text-[11px]"
            style={{ backgroundColor: `${PALETTE.amber}1A`, color: PALETTE.amber }}
            data-assignment-required
          >
            <Icon name="alert" size={12} />
            Nobody assigned — this project cannot depart until it has a crew.
          </div>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {team.map((member) => {
              const stackSkills = member.skills.filter((skill) =>
                required.has(normalizeSkill(skill.name)),
              );
              return (
                <li
                  key={member.id}
                  className="flex items-start gap-2 rounded-md bg-chrome-inset px-2 py-1.5"
                >
                  <span className="mt-[1px] flex h-6 w-6 shrink-0 items-center justify-center rounded bg-brand-accent/15 text-[9.5px] font-semibold text-brand-accent">
                    {initialsOf(member.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[11.5px] font-medium text-text-primary">
                        {member.name}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-text-muted tabular-nums">
                        {member.experienceYears} yr
                      </span>
                    </span>
                    <span className="block truncate text-[10px] text-text-muted">
                      {member.role}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-text-faint">
                      {stackSkills.map((skill) => `${skill.name} ${skill.proficiency}`).join(' · ') ||
                        'no stack skills'}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Remove ${member.name} from this project`}
                    onClick={() => void run(() => unassignEmployee(member.id))}
                    className="shrink-0 rounded px-1.5 py-0.5 text-[10px] text-text-muted transition-colors hover:bg-brand-coral/15 hover:text-brand-coral disabled:opacity-40"
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section title="Best available fit">
        {candidates.length === 0 ? (
          <p className="text-[10.5px] text-text-muted">Everyone is already on this project.</p>
        ) : (
          <ul className="ops-scroll flex max-h-64 flex-col gap-1 overflow-y-auto">
            {candidates.map(({ id, relevance }) => {
              const employee = employees[id];
              if (!employee) return null;
              return (
                <li key={id} className="flex items-center justify-between gap-2 px-1 py-1">
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] text-text-primary">
                      {employee.name}
                    </span>
                    <span className="block truncate text-[10px] text-text-muted">
                      {employee.role} · {employee.experienceYears} yr
                      {relevance > 0 && (
                        <span className="text-brand-emerald"> · covers {relevance} of this stack</span>
                      )}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    data-assign-candidate={id}
                    onClick={() => void run(() => assignEmployeesToProject(flight.id, [id]))}
                    className="shrink-0 rounded bg-brand-accent/20 px-2 py-0.5 text-[10px] font-medium text-brand-accent transition-colors hover:bg-brand-accent/30 disabled:opacity-40"
                  >
                    Assign
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      {error && <ErrorStrip>{error}</ErrorStrip>}
    </div>
  );
}
