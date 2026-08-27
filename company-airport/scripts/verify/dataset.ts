/**
 * The migration's proof: the file-driven data layer answers exactly what the database and
 * NestJS answered.
 *
 * It parses public/data/aerodrome-data-template.xlsx through the REAL parser, validator and
 * repository, then compares the four wire shapes field-for-field against the live API. Every
 * derivation the product depends on rides on this — readiness levels and their reason
 * strings, velocity scores and each weighted component, technology risk labels, duplicate
 * counts, the crew joins that decide whether a project may fly.
 *
 * It runs in plain node under `--experimental-strip-types`, like the other checks here, and
 * it is the reason the backends stay on disk until the migration is signed off: once they
 * are gone there is nothing left to compare against.
 *
 *   npm run verify:dataset                # needs the old API on :3001
 *   API_URL=http://host:3001 npm run verify:dataset
 *
 * When the API is unreachable it still runs the half that needs no server: parse, validate,
 * and a set of self-consistency assertions about the built shapes.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { parseSourceFiles } from '@/lib/data/parse';
import { validate } from '@/lib/data/validate';
import { buildWorkbook } from '@/lib/data/workbookOut';
import {
  buildApiEmployees,
  buildApiFeatures,
  buildApiProjects,
  buildApiTechnologies,
} from '@/lib/data/repository';

const API = process.env.API_URL ?? 'http://localhost:3001';
const WORKBOOK =
  process.env.WORKBOOK ??
  path.resolve(import.meta.dirname, '../../public/data/aerodrome-data-template.xlsx');

let failures = 0;
let checks = 0;

function check(label: string, ok: boolean, detail = ''): void {
  checks += 1;
  if (!ok) failures += 1;
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? ` — ${detail}` : ''}`);
}

/**
 * A structural diff that reports the PATH of each difference rather than dumping two
 * objects. Comparing 37 enriched projects by eye is not a thing anyone does twice.
 *
 * DELIBERATELY ASYMMETRIC on object keys: it walks the keys the local layer produces, not
 * the union. The old API returned whole Prisma rows — `projectManager` arrived with an id,
 * an email, a department and two timestamps where `ApiProject` declares only `{ name }`,
 * and every `skills[]` entry carried its own row id. `lib/api/adapters.ts` reads none of
 * that. The contract being verified is "everything the frontend consumes is identical",
 * and demanding the extra columns too would have meant shipping dead weight into the
 * browser to make a check go green. A field the local layer DROPS is still caught: it
 * compares as `undefined` against a real value and fails on the line below.
 */
function diff(a: unknown, b: unknown, at = ''): string[] {
  if (a === b) return [];

  if (typeof a === 'number' && typeof b === 'number') {
    // Both sides round derived scores to 3 decimals; anything below that is float noise
    // from a different order of operations, not a behavioural difference.
    return Math.abs(a - b) < 1e-6 ? [] : [`${at}: ${a} !== ${b}`];
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return [`${at}: length ${a.length} !== ${b.length}`];
    }
    return a.flatMap((entry, index) => diff(entry, b[index], `${at}[${index}]`));
  }

  if (a && b && typeof a === 'object' && typeof b === 'object') {
    return Object.keys(a).flatMap((key) =>
      diff(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
        at ? `${at}.${key}` : key,
      ),
    );
  }

  return [`${at}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`];
}

/** Compare two collections keyed by id, reporting membership before contents. */
function compareById(
  label: string,
  mine: { id: string }[],
  theirs: { id: string }[],
  fields: string[],
): void {
  check(`${label}: row count`, mine.length === theirs.length, `${mine.length} vs ${theirs.length}`);

  const theirsById = new Map(theirs.map((row) => [row.id, row as Record<string, unknown>]));
  const missing = mine.filter((row) => !theirsById.has(row.id));
  check(`${label}: every row exists on the API`, missing.length === 0, missing.map((r) => r.id).join(', '));

  const differences: string[] = [];
  for (const row of mine as Record<string, unknown>[]) {
    const other = theirsById.get(row.id as string);
    if (!other) continue;
    for (const field of fields) {
      differences.push(
        ...diff(row[field], other[field], `${String(row.id)}.${field}`),
      );
    }
  }

  check(
    `${label}: ${fields.length} fields identical across ${mine.length} rows`,
    differences.length === 0,
    differences.slice(0, 6).join(' | ') +
      (differences.length > 6 ? ` (+${differences.length - 6} more)` : ''),
  );
}

async function main(): Promise<void> {
  console.log(`\n== Parsing ${path.relative(process.cwd(), WORKBOOK)} ==`);

  const bytes = readFileSync(WORKBOOK);
  const raw = await parseSourceFiles([
    {
      name: path.basename(WORKBOOK),
      buffer: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer,
    },
  ]);

  const { report, dataset } = validate(raw);
  for (const summary of report.summaries) {
    console.log(
      `  ${summary.sheet.padEnd(24)} ${summary.present ? String(summary.accepted).padStart(4) : '   -'}` +
        (summary.rejected ? `  (${summary.rejected} rejected)` : ''),
    );
  }
  for (const issue of report.issues.slice(0, 10)) {
    console.log(
      `  issue: ${issue.sheet}${issue.row ? ` row ${issue.row}` : ''}${issue.column ? ` [${issue.column}]` : ''} — ${issue.message}`,
    );
  }

  check('workbook validates', report.ok, `${report.issues.length} issues`);
  if (!dataset) {
    console.log('\nCannot continue without a valid dataset.');
    process.exit(1);
  }

  // The API derives against "now"; so must we, or every schedule-sensitive score differs.
  const now = new Date();
  const projects = buildApiProjects(dataset, now);
  const employees = buildApiEmployees(dataset);
  const technologies = buildApiTechnologies(dataset, now);
  const features = buildApiFeatures(dataset);

  console.log('\n== Self-consistency ==');
  check(
    'every project carries a readiness level',
    projects.every((project) => ['ready', 'review', 'hold'].includes(project.readiness.level)),
  );
  check(
    'readiness reasons are never empty',
    projects.every((project) => project.readiness.reasons.length > 0),
  );
  check(
    'a hold is never clearable',
    projects.every(
      (project) => project.readiness.level !== 'hold' || !project.readiness.clearable,
    ),
  );
  check(
    'velocity always reports all five components',
    projects.every((project) => project.velocity.components.length === 5),
  );
  check(
    'no derived number is NaN',
    projects.every(
      (project) =>
        Number.isFinite(project.velocity.score) &&
        Number.isFinite(project.healthScore) &&
        Number.isFinite(project.completionPct),
    ),
  );
  check(
    'an unstaffed project is always held',
    projects.every(
      (project) => project.teamEmployees.length > 0 || project.readiness.level === 'hold',
    ),
  );
  check(
    'createdAt ordering is total (no ties that id cannot break)',
    new Set(projects.map((project) => `${project.createdAt}|${project.id}`)).size ===
      projects.length,
  );

  console.log('\n== Round trip ==');
  // Export and re-import must produce the same tables. This is the property that makes
  // "Download workbook" a real save rather than a lossy screenshot of the data — it is now
  // the only place edits live permanently, so a column silently dropped on the way out
  // would destroy work with no error anywhere.
  const exported = await buildWorkbook(dataset);
  const reread = validate(
    await parseSourceFiles([
      { name: 'roundtrip.xlsx', buffer: await exported.arrayBuffer() },
    ]),
  );
  check('the exported workbook re-validates', reread.report.ok, `${reread.report.issues.length} issues`);
  if (reread.dataset) {
    const differences = diff(dataset, reread.dataset, 'dataset');
    check(
      're-importing the export reproduces every table',
      differences.length === 0,
      differences.slice(0, 4).join(' | '),
    );
    check(
      're-deriving from the round trip gives the same projects',
      diff(projects, buildApiProjects(reread.dataset, now), 'projects').length === 0,
    );
  }

  console.log('\n== Against the live API ==');
  let live: {
    projects: { id: string }[];
    employees: { id: string }[];
    technologies: { id: string }[];
    features: { id: string }[];
  };
  try {
    const [p, e, t, f] = await Promise.all(
      ['/projects', '/employees', '/technologies', '/features'].map((route) =>
        fetch(`${API}${route}`).then((response) => response.json()),
      ),
    );
    live = { projects: p, employees: e, technologies: t, features: f };
  } catch {
    console.log(
      `  skipped — ${API} is unreachable. Start the old backend to run the comparison half.`,
    );
    return finish();
  }

  compareById('projects', projects, live.projects, [
    'code',
    'name',
    'status',
    'priority',
    'projectType',
    'completionPct',
    'businessCriticalityRating',
    'projectManager',
    'businessCapability',
    'technologies',
    'teamEmployees',
    'readiness',
    'velocity',
    'statusHistory',
  ]);

  compareById('employees', employees, live.employees, [
    'name',
    'email',
    'department',
    'team',
    'role',
    'experienceYears',
    'isAvailableForAssignment',
    'skills',
    'projectAssignments',
  ]);

  compareById('technologies', technologies, live.technologies, [
    'name',
    'version',
    'category',
    'isModern',
    'healthPct',
    'lifecycleState',
    'securityRating',
    'reliabilityScore',
    'modernizationReadiness',
    'risk',
    'duplicate',
    'usedByProjects',
    'projectCount',
  ]);

  compareById('features', features, live.features, [
    'name',
    'slug',
    'reusabilityStatus',
    'project',
    'ownerEmployee',
    'technologies',
  ]);

  finish();
}

function finish(): void {
  console.log(`\n${checks - failures}/${checks} checks passed`);
  if (failures > 0) process.exit(1);
}

await main();
