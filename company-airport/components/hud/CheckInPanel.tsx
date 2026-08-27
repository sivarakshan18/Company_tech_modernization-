'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

import { EmployeeForm } from '@/components/hud/EmployeeForm';
import { Icon } from '@/components/ui/ops/Icon';
import { Panel } from '@/components/ui/ops/Panel';
import { Chip, OpsButton, StatusDot } from '@/components/ui/ops/Primitives';
import {
  createEmployee,
  deleteEmployee,
  updateEmployee,
  type EmployeeInput,
} from '@/lib/api/mutations';
import { PALETTE } from '@/lib/three/palette';
import { SceneStep, useAppStore } from '@/store';

// Step 2 (Check-In) — the terminal crew roster: department/team/role/skills/experience per
// employee, their assigned project, an availability toggle, and full create/edit/remove.
//
// Every write goes to PostgreSQL through lib/api/mutations and then re-hydrates the whole
// store, so the 3D crowd, the skill-gap coverage and the tower's readiness all move
// together. Nothing here mutates the roster locally and hopes — the 60-second poll would
// overwrite it, which is exactly what the old availability toggle did.

export function CheckInPanel() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const employees = useAppStore((state) => state.employees);
  const employeeOrder = useAppStore((state) => state.employeeOrder);
  const flights = useAppStore((state) => state.flights);
  const selectedEmployeeId = useAppStore((state) => state.selectedEmployeeId);
  const selectEmployee = useAppStore((state) => state.selectEmployee);
  const hoveredEmployeeId = useAppStore((state) => state.hoveredEmployeeId);
  const setHoveredEmployee = useAppStore((state) => state.setHoveredEmployee);
  const setEmployeeReadyToBoard = useAppStore((state) => state.setEmployeeReadyToBoard);
  const storyMode = useAppStore((state) => state.storyMode);

  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<'idle' | 'add' | 'edit'>('idle');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  // A cinematic owns the frame. This is the one panel that is not part of the dashboard
  // shell (which hides itself), so it has to opt out here — the tour visits the check-in
  // mode, and the roster sitting over its caption reads as chrome that failed to clear.
  if (sceneStep !== SceneStep.CheckIn || storyMode) return null;

  const available = employeeOrder.filter((id) => employees[id]?.readyToBoard).length;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      setMode('idle');
      setPendingDelete(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  };

  const submit = (input: EmployeeInput) =>
    void run(async () => {
      if (mode === 'edit' && selectedEmployeeId) {
        await updateEmployee(selectedEmployeeId, input);
      } else {
        await createEmployee(input);
      }
    });

  // A roster row's own motion. Height is animated so a removed row collapses the list
  // rather than snapping it, which is what makes an add or a delete legible at a glance.
  const rowMotion = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, height: 0 },
        animate: { opacity: 1, height: 'auto' as const },
        exit: { opacity: 0, height: 0 },
        transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div className="pointer-events-auto w-full" data-roster-panel>
      <Panel
        title="Terminal roster"
        bodyClassName="max-h-[calc(100vh-13rem)]"
        action={
          <div className="flex items-center gap-1.5">
            <Chip color={PALETTE.emerald}>
              {available}/{employeeOrder.length} available
            </Chip>
            <OpsButton
              variant={mode === 'add' ? 'accent' : 'ghost'}
              className="h-6 px-2 text-[11px]"
              title="Add an employee"
              onClick={() => {
                setError(null);
                setMode(mode === 'add' ? 'idle' : 'add');
              }}
            >
              <Icon name="close" size={11} className="rotate-45" />
              Add
            </OpsButton>
          </div>
        }
      >
        {error && (
          <div
            className="mb-2 rounded-md px-2.5 py-1.5 text-[11px]"
            style={{ backgroundColor: 'rgba(255,77,90,0.12)', color: PALETTE.coral }}
          >
            {error}
          </div>
        )}

        <AnimatePresence initial={false}>
          {mode === 'add' && (
            <motion.div {...rowMotion} className="overflow-hidden">
              <div className="pb-2">
                <EmployeeForm busy={busy} onSubmit={submit} onCancel={() => setMode('idle')} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <ul className="-mx-1 flex flex-col divide-y divide-white/[0.05]">
          <AnimatePresence initial={false}>
            {employeeOrder.map((id) => {
              const employee = employees[id];
              if (!employee) return null;
              const active = id === selectedEmployeeId;
              const hovered = id === hoveredEmployeeId;
              const assignedFlight = employee.assignedFlightId
                ? flights[employee.assignedFlightId]
                : null;
              return (
                <motion.li
                  key={id}
                  layout={!reduceMotion}
                  {...rowMotion}
                  data-employee-row={id}
                  className="overflow-hidden"
                >
                  <div
                    // Pointer sync with the scene: hovering a row rings that person on the
                    // apron, and hovering them out there highlights this row. The check-in
                    // step is two views of one roster, so pointing at someone in either
                    // should answer "which one is that" in the other.
                    onPointerEnter={() => setHoveredEmployee(id)}
                    onPointerLeave={() => setHoveredEmployee(null)}
                    className={`rounded-md transition-colors ${
                      active
                        ? 'bg-brand-accent-soft'
                        : hovered
                          ? 'bg-white/[0.07]'
                          : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        selectEmployee(active ? null : id);
                        setMode('idle');
                        setPendingDelete(null);
                      }}
                      className="flex w-full items-center gap-2.5 px-2.5 py-2 text-left"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand-accent/15 text-[10px] font-semibold text-brand-accent">
                        {employee.name
                          .split(' ')
                          .map((p) => p[0])
                          .join('')
                          .slice(0, 2)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-medium text-text-primary">
                          {employee.name}
                        </span>
                        <span className="block truncate text-[10.5px] text-text-muted">
                          {employee.role} · {employee.team}
                        </span>
                      </span>
                      <StatusDot color={employee.readyToBoard ? PALETTE.emerald : PALETTE.amber} />
                    </button>

                    {active && mode === 'edit' && (
                      <div className="px-2.5 pb-2.5">
                        <EmployeeForm
                          employee={employee}
                          busy={busy}
                          onSubmit={submit}
                          onCancel={() => setMode('idle')}
                        />
                      </div>
                    )}

                    {active && mode !== 'edit' && (
                      <div className="px-2.5 pb-2.5">
                        {/* Proficiency is the point of the skill record — a bare name cannot
                            answer whether the team actually covers its stack. */}
                        <div className="mb-2 flex flex-wrap gap-1">
                          {employee.skills.map((skill) => (
                            <Chip key={skill.name}>
                              <span className="flex items-center gap-1.5">
                                {skill.name}
                                <span
                                  className="flex gap-[2px]"
                                  title={`Proficiency ${skill.proficiency} of 5`}
                                >
                                  {[1, 2, 3, 4, 5].map((level) => (
                                    <span
                                      key={level}
                                      className="h-[3px] w-[3px] rounded-full"
                                      style={{
                                        backgroundColor:
                                          level <= skill.proficiency
                                            ? PALETTE.accent
                                            : 'rgba(255,255,255,0.18)',
                                      }}
                                    />
                                  ))}
                                </span>
                              </span>
                            </Chip>
                          ))}
                        </div>
                        <div className="flex items-center justify-between py-[3px] text-[11.5px]">
                          <span className="text-text-secondary">Department</span>
                          <span className="text-text-primary">{employee.department}</span>
                        </div>
                        <div className="flex items-center justify-between py-[3px] text-[11.5px]">
                          <span className="text-text-secondary">Experience</span>
                          <span className="text-text-primary tabular-nums">
                            {employee.experienceYears} yrs
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 py-[3px] text-[11.5px]">
                          <span className="shrink-0 text-text-secondary">Assigned</span>
                          <span className="truncate text-text-primary">
                            {assignedFlight?.name ?? '—'}
                          </span>
                        </div>
                        {/* The identifier the 3D scene shows when you click this person —
                            the two readouts have to agree, which is why it is here too. */}
                        <div className="flex items-center justify-between gap-2 py-[3px] text-[11.5px]">
                          <span className="shrink-0 text-text-secondary">Employee ID</span>
                          <span
                            className="truncate font-mono text-[10.5px] text-text-primary"
                            title={employee.id}
                          >
                            {employee.id}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            const next = !employee.readyToBoard;
                            // Optimistic so the dot answers immediately, then persisted.
                            // A failed write is corrected by the refresh inside the action.
                            setEmployeeReadyToBoard(id, next);
                            void run(() =>
                              updateEmployee(id, { isAvailableForAssignment: next }),
                            );
                          }}
                          className={`mt-2.5 flex h-7 w-full items-center justify-center gap-1.5 rounded-md text-[11px] font-medium transition-colors disabled:opacity-50 ${
                            employee.readyToBoard
                              ? 'bg-brand-emerald/15 text-brand-emerald ring-1 ring-inset ring-brand-emerald/40 hover:bg-brand-emerald/25'
                              : 'bg-white/[0.03] text-text-secondary ring-1 ring-inset ring-chrome-border-strong hover:bg-white/[0.07]'
                          }`}
                        >
                          {employee.readyToBoard && (
                            <Icon name="close" size={12} className="rotate-45" />
                          )}
                          {employee.readyToBoard ? 'Available for assignment' : 'Mark available'}
                        </button>

                        <div className="mt-1.5 flex gap-1.5">
                          <OpsButton
                            variant="outline"
                            className="h-7 flex-1 text-[11px]"
                            disabled={busy}
                            onClick={() => {
                              setError(null);
                              setMode('edit');
                            }}
                          >
                            <Icon name="wrench" size={11} />
                            Edit
                          </OpsButton>
                          {pendingDelete === id ? (
                            <OpsButton
                              variant="outline"
                              className="h-7 flex-1 text-[11px] !text-brand-coral !ring-brand-coral/40"
                              disabled={busy}
                              onClick={() => void run(() => deleteEmployee(id))}
                            >
                              {busy ? 'Removing…' : 'Confirm remove'}
                            </OpsButton>
                          ) : (
                            <OpsButton
                              variant="ghost"
                              className="h-7 flex-1 text-[11px]"
                              disabled={busy}
                              title="Remove from the roster — the record is retained"
                              onClick={() => setPendingDelete(id)}
                            >
                              <Icon name="close" size={11} />
                              Remove
                            </OpsButton>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </Panel>
    </div>
  );
}
