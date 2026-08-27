'use client';

import { Bar, Section, normalizeSkill } from '@/components/hud/sections/shared';
import { Icon } from '@/components/ui/ops/Icon';
import { Chip, OpsButton, StatusDot } from '@/components/ui/ops/Primitives';
import { PROFICIENT_AT } from '@/lib/hud/capability';
import { getPartSlot, getTechMaterial } from '@/lib/three/explodedAircraftLayout';
import { PALETTE } from '@/lib/three/palette';
import { SceneStep, useAppStore } from '@/store';
import type { Flight, TechCategory, Technology } from '@/types';

// The stack tab. Two jobs: say what this project is built on, and stay in lockstep with
// the 3D exploded view — hovering a row highlights its part, clicking one opens that
// technology, and both directions work because the hover/selection ids live in the store.
//
// Grouped by category rather than listed flat, matching the reference's Frontend /
// Backend / Database / Cloud badge groups. Technology carries no lifecycle verdict any
// more (Phase 27): it answers "what does this use" and "who else uses it", nothing else.

const CATEGORY_ORDER: readonly TechCategory[] = [
  'frontend',
  'backend',
  'database',
  'infrastructure',
  'ai-ml',
  'devops',
  'security',
];

const CATEGORY_LABEL: Record<TechCategory, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Database',
  infrastructure: 'Infrastructure',
  'ai-ml': 'AI / ML',
  devops: 'DevOps',
  security: 'Security',
};

export function TechnologySection({ flight }: { flight: Flight }) {
  const technologies = useAppStore((state) => state.technologies);
  const employees = useAppStore((state) => state.employees);
  const sceneStep = useAppStore((state) => state.sceneStep);
  const goToStep = useAppStore((state) => state.goToStep);
  const explodedPartId = useAppStore((state) => state.explodedPartId);
  const hoveredPartId = useAppStore((state) => state.hoveredPartId);
  const setExplodedPart = useAppStore((state) => state.setExplodedPart);
  const setHoveredPart = useAppStore((state) => state.setHoveredPart);

  const exploded = sceneStep === SceneStep.FlightBreakdown;

  const selectedMapping = flight.techStack.find(
    (mapping) => mapping.techSlotId === explodedPartId,
  );
  const selectedTechnology = selectedMapping ? technologies[selectedMapping.technologyId] : null;

  if (selectedTechnology) {
    return (
      <TechnologyDetail
        technology={selectedTechnology}
        onClose={() => setExplodedPart(null)}
        onOptimize={() => goToStep(SceneStep.Optimization)}
      />
    );
  }

  // Required skills ARE the project's technologies — the same derivation the API uses.
  const requiredSkills = flight.techStack
    .map((mapping) => technologies[mapping.technologyId]?.name)
    .filter((name): name is string => Boolean(name));

  const teamBest = new Map<string, number>();
  for (const id of flight.teamEmployeeIds) {
    const member = employees[id];
    if (!member) continue;
    for (const skill of member.skills) {
      const key = normalizeSkill(skill.name);
      teamBest.set(key, Math.max(teamBest.get(key) ?? 0, skill.proficiency));
    }
  }

  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    entries: flight.techStack.filter(
      (mapping) => technologies[mapping.technologyId]?.category === category,
    ),
  })).filter((group) => group.entries.length > 0);

  const uncategorized = flight.techStack.filter(
    (mapping) => !technologies[mapping.technologyId],
  );

  return (
    <div>
      <OpsButton
        variant={exploded ? 'accent' : 'outline'}
        data-toggle-exploded
        onClick={() => goToStep(exploded ? SceneStep.SelectFlight : SceneStep.FlightBreakdown)}
        className="w-full"
      >
        <Icon name="layers" size={13} />
        {exploded ? 'Close exploded view' : `Exploded view · ${flight.techStack.length} systems`}
      </OpsButton>

      {flight.techStack.length === 0 ? (
        <p className="mt-3 text-[10.5px] text-text-muted">
          No technologies recorded for this project.
        </p>
      ) : (
        <>
          {grouped.map((group) => (
            <Section key={group.category} title={CATEGORY_LABEL[group.category]}>
              <ul className="-mx-1 flex flex-col">
                {group.entries.map((mapping) => {
                  const technology = technologies[mapping.technologyId];
                  const slot = technology ? getPartSlot(technology.category) : null;
                  const material = getTechMaterial(technology?.category ?? 'backend');
                  const active = hoveredPartId === mapping.techSlotId;
                  return (
                    <li key={mapping.techSlotId}>
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredPart(mapping.techSlotId)}
                        onMouseLeave={() => setHoveredPart(null)}
                        onClick={() => setExplodedPart(mapping.techSlotId)}
                        data-tech-row={mapping.techSlotId}
                        className={`w-full rounded-md px-2 py-1.5 text-left transition-colors ${
                          active ? 'bg-brand-accent-soft' : 'hover:bg-white/[0.05]'
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-1.5">
                            <StatusDot color={material.color} />
                            <span className="truncate text-[11.5px] font-medium text-text-primary">
                              {technology?.name ?? mapping.techSlotId}
                            </span>
                            {technology && (
                              <span className="shrink-0 font-mono text-[9.5px] text-text-faint">
                                v{technology.version}
                              </span>
                            )}
                          </span>
                          <span className="shrink-0 font-mono text-[10.5px] text-text-secondary tabular-nums">
                            {technology?.healthPct ?? 0}%
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-text-muted">
                          {slot?.label ?? mapping.techSlotId}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Section>
          ))}

          {uncategorized.length > 0 && (
            <Section title="Unresolved">
              <div className="flex flex-wrap gap-1">
                {uncategorized.map((mapping) => (
                  <Chip key={mapping.technologyId}>{mapping.technologyId}</Chip>
                ))}
              </div>
            </Section>
          )}
        </>
      )}

      <Section title="Capability coverage">
        {requiredSkills.length === 0 ? (
          <p className="text-[10.5px] text-text-muted">
            No stack, so no skills are required of the crew.
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {requiredSkills.map((skill) => {
              const best = teamBest.get(normalizeSkill(skill)) ?? 0;
              const covered = best >= PROFICIENT_AT;
              return (
                <li
                  key={skill}
                  className="flex items-center justify-between gap-2 text-[10.5px]"
                >
                  <span className="truncate text-text-secondary">{skill}</span>
                  <span
                    className="shrink-0 font-mono tabular-nums"
                    style={{ color: covered ? PALETTE.emerald : PALETTE.amber }}
                  >
                    {covered ? `covered · ${best}` : best > 0 ? `partial · best ${best}` : 'nobody'}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </div>
  );
}

function TechnologyDetail({
  technology,
  onClose,
  onOptimize,
}: {
  technology: Technology;
  onClose: () => void;
  onOptimize: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={onClose}
        className="flex items-center gap-1 self-start text-[11px] text-text-secondary transition-colors hover:text-brand-accent"
      >
        <Icon name="chevron-left" size={13} />
        All systems
      </button>

      <div>
        <div className="text-[14px] font-semibold text-text-primary">{technology.name}</div>
        <div className="font-mono text-[11px] text-text-muted">v{technology.version}</div>
      </div>

      <div className="flex flex-col gap-2">
        <Bar label="Health" pct={technology.healthPct} />
        <Bar label="Security" pct={technology.securityRating} />
        <Bar label="Reliability" pct={technology.reliabilityScore} />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Chip>{technology.category}</Chip>
      </div>

      {/* ADOPTION, not lifecycle. Project -> Technologies is the list behind this card;
          this is the other direction, and together they are the whole of what technology
          means in this product now. */}
      <div>
        <div className="mb-1.5 text-[10.5px] text-text-muted">
          Used by {technology.usedByProjects.length}{' '}
          {technology.usedByProjects.length === 1 ? 'project' : 'projects'}
        </div>
        <ul className="flex flex-col gap-1">
          {technology.usedByProjects.map((project) => (
            <li key={project.id} className="flex items-center justify-between gap-2 text-[11px]">
              <span className="truncate text-text-secondary">{project.name}</span>
              <span className="shrink-0 font-mono text-text-muted tabular-nums">
                {Math.round(project.completionPct)}%
              </span>
            </li>
          ))}
          {technology.usedByProjects.length === 0 && (
            <li className="text-[11px] text-text-muted">No projects record this technology.</li>
          )}
        </ul>
      </div>

      <OpsButton variant="accent" className="w-full" onClick={onOptimize}>
        <Icon name="wrench" size={13} />
        Optimize project
      </OpsButton>
    </div>
  );
}
