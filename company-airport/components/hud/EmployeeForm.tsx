'use client';

import { useState } from 'react';

import { OpsButton } from '@/components/ui/ops/Primitives';
import type { EmployeeInput } from '@/lib/api/mutations';
import { FIELD, LABEL } from '@/components/hud/formStyles';
import { useAppStore } from '@/store';
import type { Department, Employee, EmployeeSkill } from '@/types';

// The add/edit form for one employee. Presentational and self-contained: it owns only its
// own draft state and hands a finished EmployeeInput back, so CheckInPanel keeps the write
// and the error handling in one place.

const DEPARTMENTS: Department[] = [
  'Engineering',
  'Product',
  'Design',
  'Data/AI',
  'Operations',
  'Sales',
  'Executive',
];

/**
 * Skills are entered as free text because a rated skill is two values and a repeating
 * add-a-row widget would dominate a panel this narrow. `React:5, SQL` — the level is
 * optional and defaults to 3, and anything out of 1..5 is clamped rather than rejected,
 * since the backend's guard would otherwise fail the whole submit over a typo.
 */
function parseSkills(text: string): EmployeeSkill[] {
  return text
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [name, level] = entry.split(':');
      const proficiency = Number.parseInt(level ?? '', 10);
      return {
        name: name.trim(),
        proficiency: Number.isFinite(proficiency)
          ? Math.min(5, Math.max(1, proficiency))
          : 3,
      };
    })
    .filter((skill) => skill.name.length > 0);
}

function formatSkills(skills: EmployeeSkill[]): string {
  return skills.map((skill) => `${skill.name}:${skill.proficiency}`).join(', ');
}


export function EmployeeForm({
  employee,
  busy,
  onSubmit,
  onCancel,
}: {
  /** Absent when adding. */
  employee?: Employee;
  busy: boolean;
  onSubmit: (input: EmployeeInput) => void;
  onCancel: () => void;
}) {
  const flights = useAppStore((state) => state.flights);
  const flightOrder = useAppStore((state) => state.flightOrder);

  const [name, setName] = useState(employee?.name ?? '');
  const [email, setEmail] = useState(employee?.email ?? '');
  const [role, setRole] = useState(employee?.role ?? '');
  const [team, setTeam] = useState(employee?.team ?? '');
  const [department, setDepartment] = useState<Department>(
    employee?.department ?? 'Engineering',
  );
  const [experienceYears, setExperienceYears] = useState(
    String(employee?.experienceYears ?? 1),
  );
  const [projectId, setProjectId] = useState(employee?.assignedFlightId ?? '');
  const [skills, setSkills] = useState(formatSkills(employee?.skills ?? []));

  const years = Number.parseInt(experienceYears, 10);
  const complete =
    name.trim().length > 0 &&
    email.includes('@') &&
    role.trim().length > 0 &&
    team.trim().length > 0 &&
    Number.isFinite(years) &&
    years >= 0;

  return (
    <div className="rounded-md bg-white/[0.03] p-2.5 ring-1 ring-inset ring-chrome-border-strong">
      <div className="grid grid-cols-2 gap-2">
        <div className="col-span-2">
          <label className={LABEL} htmlFor="emp-name">
            Name
          </label>
          <input
            id="emp-name"
            className={FIELD}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ada Lovelace"
          />
        </div>
        <div className="col-span-2">
          <label className={LABEL} htmlFor="emp-email">
            Email
          </label>
          <input
            id="emp-email"
            className={FIELD}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ada@example.com"
          />
        </div>
        <div>
          <label className={LABEL} htmlFor="emp-role">
            Role
          </label>
          <input
            id="emp-role"
            className={FIELD}
            value={role}
            onChange={(event) => setRole(event.target.value)}
            placeholder="Staff Engineer"
          />
        </div>
        <div>
          <label className={LABEL} htmlFor="emp-team">
            Team
          </label>
          <input
            id="emp-team"
            className={FIELD}
            value={team}
            onChange={(event) => setTeam(event.target.value)}
            placeholder="Platform"
          />
        </div>
        <div>
          <label className={LABEL} htmlFor="emp-dept">
            Department
          </label>
          <select
            id="emp-dept"
            className={FIELD}
            value={department}
            onChange={(event) => setDepartment(event.target.value as Department)}
          >
            {DEPARTMENTS.map((value) => (
              <option key={value} value={value} className="bg-[#11161b]">
                {value}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL} htmlFor="emp-years">
            Experience (yrs)
          </label>
          <input
            id="emp-years"
            className={FIELD}
            value={experienceYears}
            inputMode="numeric"
            onChange={(event) => setExperienceYears(event.target.value)}
          />
        </div>
        <div className="col-span-2">
          <label className={LABEL} htmlFor="emp-project">
            Project
          </label>
          <select
            id="emp-project"
            className={FIELD}
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
          >
            <option value="" className="bg-[#11161b]">
              Unassigned
            </option>
            {flightOrder.map((id) => (
              <option key={id} value={id} className="bg-[#11161b]">
                {flights[id]?.name ?? id}
              </option>
            ))}
          </select>
        </div>
        <div className="col-span-2">
          <label className={LABEL} htmlFor="emp-skills">
            Skills — name:level, comma separated
          </label>
          <input
            id="emp-skills"
            className={FIELD}
            value={skills}
            onChange={(event) => setSkills(event.target.value)}
            placeholder="React:5, PostgreSQL:4"
          />
        </div>
      </div>

      <div className="mt-2.5 flex gap-2">
        <OpsButton
          variant="accent"
          disabled={!complete || busy}
          className="h-7 flex-1 text-[11px]"
          onClick={() =>
            onSubmit({
              name: name.trim(),
              email: email.trim(),
              department,
              team: team.trim(),
              role: role.trim(),
              experienceYears: years,
              skills: parseSkills(skills),
              // null rather than undefined so "Unassigned" actually takes them off a
              // project — undefined means "leave staffing alone" to the API.
              projectId: projectId === '' ? null : projectId,
            })
          }
        >
          {busy ? 'Saving…' : employee ? 'Save changes' : 'Add employee'}
        </OpsButton>
        <OpsButton variant="ghost" className="h-7 text-[11px]" onClick={onCancel} disabled={busy}>
          Cancel
        </OpsButton>
      </div>
    </div>
  );
}
