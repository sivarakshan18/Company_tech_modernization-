/**
 * Raw rows -> a validated Dataset, or a report saying exactly what is wrong.
 *
 * Three passes, in this order, because each depends on the last having succeeded:
 *   1. STRUCTURE - every required sheet present, every required column present.
 *   2. FIELDS    - types, ranges, enums, dates, duplicate primary keys.
 *   3. RELATIONS - every foreign key resolves to a row that pass 2 accepted.
 *
 * The rule the product cares about most: NOTHING IS SILENTLY DISCARDED. A row that fails
 * validation produces an issue naming the sheet, the row number as the spreadsheet shows
 * it, and the column - and the import is refused. A partial import that quietly dropped
 * two join rows would surface as a project mysteriously missing a technology, days later.
 */

import {
  ENUM_ALIASES,
  SHEETS,
  type ColumnSpec,
  type Dataset,
  type SheetKey,
  type SheetSpec,
} from '@/lib/data/schema';
import type { RawCell, RawRow, RawSheets } from '@/lib/data/parse';

export type IssueSeverity = 'error' | 'warning';

export interface ImportIssue {
  severity: IssueSeverity;
  sheet: string;
  /** 1-based spreadsheet row (the header is row 1, so the first data row is 2). */
  row: number | null;
  column: string | null;
  message: string;
}

export interface SheetSummary {
  sheet: string;
  present: boolean;
  accepted: number;
  rejected: number;
}

export interface ImportReport {
  ok: boolean;
  summaries: SheetSummary[];
  issues: ImportIssue[];
  unknownSheets: string[];
  sourceNames: string[];
}

export interface ValidationResult {
  report: ImportReport;
  /** Present only when `report.ok` - there is no such thing as a partial import here. */
  dataset: Dataset | null;
}

/** Spreadsheet row number for the nth data row, with the header occupying row 1. */
function rowNumber(index: number): number {
  return index + 2;
}

export function validate(raw: RawSheets): ValidationResult {
  const issues: ImportIssue[] = [];
  const summaries: SheetSummary[] = [];
  const accepted = new Map<SheetKey, Record<string, unknown>[]>();
  /** Primary keys accepted per sheet, for the relationship pass. */
  const keysBySheet = new Map<SheetKey, Set<string>>();

  // Passes 1 and 2: structure and fields, sheet by sheet.
  for (const spec of SHEETS) {
    const rows = raw.tables.get(spec.sheet);

    if (!rows) {
      summaries.push({ sheet: spec.sheet, present: false, accepted: 0, rejected: 0 });
      if (!spec.optional) {
        issues.push({
          severity: 'error',
          sheet: spec.sheet,
          row: null,
          column: null,
          message: `Required sheet "${spec.sheet}" is missing.`,
        });
      }
      accepted.set(spec.key, []);
      keysBySheet.set(spec.key, new Set());
      continue;
    }

    const structural = checkColumns(spec, rows);
    issues.push(...structural);
    if (structural.length > 0) {
      summaries.push({
        sheet: spec.sheet,
        present: true,
        accepted: 0,
        rejected: rows.length,
      });
      accepted.set(spec.key, []);
      keysBySheet.set(spec.key, new Set());
      continue;
    }

    const checked = checkRows(spec, rows);
    issues.push(...checked.issues);
    accepted.set(spec.key, checked.rows);
    keysBySheet.set(spec.key, checked.keys);
    summaries.push({
      sheet: spec.sheet,
      present: true,
      accepted: checked.rows.length,
      rejected: rows.length - checked.rows.length,
    });
  }

  // Pass 3: relationships.
  for (const spec of SHEETS) {
    const rows = accepted.get(spec.key) ?? [];
    const refColumns = spec.columns.filter((column) => column.references);
    if (refColumns.length === 0) continue;

    rows.forEach((row, index) => {
      for (const column of refColumns) {
        const value = row[column.name];
        if (value === null || value === undefined) continue;
        const target = keysBySheet.get(column.references as SheetKey);
        if (!target?.has(String(value))) {
          const targetSheet =
            SHEETS.find((entry) => entry.key === column.references)?.sheet ??
            String(column.references);
          issues.push({
            severity: 'error',
            sheet: spec.sheet,
            row: rowNumber(index),
            column: column.name,
            message: `"${String(value)}" does not match any row in ${targetSheet}.`,
          });
        }
      }
    });
  }

  const ok = !issues.some((issue) => issue.severity === 'error');

  return {
    report: {
      ok,
      summaries,
      issues,
      unknownSheets: raw.unknownSheets,
      sourceNames: raw.sourceNames,
    },
    dataset: ok ? assemble(accepted) : null,
  };
}

// Pass 1: columns.

/**
 * Reported ONCE per sheet rather than once per row.
 *
 * The header keys come off the first data row, which is safe because the parser passes
 * `defval: null` - every declared column is present on every row object, whether or not
 * the cell had anything in it.
 */
function checkColumns(spec: SheetSpec, rows: RawRow[]): ImportIssue[] {
  if (rows.length === 0) return [];
  const present = new Set(Object.keys(rows[0]));
  const issues: ImportIssue[] = [];
  for (const column of spec.columns) {
    if (!column.required) continue;
    if (!present.has(column.name)) {
      issues.push({
        severity: 'error',
        sheet: spec.sheet,
        row: null,
        column: column.name,
        message: `Required column "${column.name}" is missing from sheet "${spec.sheet}".`,
      });
    }
  }
  return issues;
}

// Pass 2: fields.

interface RowsResult {
  rows: Record<string, unknown>[];
  issues: ImportIssue[];
  keys: Set<string>;
}

function checkRows(spec: SheetSpec, rows: RawRow[]): RowsResult {
  const out: Record<string, unknown>[] = [];
  const issues: ImportIssue[] = [];
  const keys = new Set<string>();

  rows.forEach((raw, index) => {
    const line = rowNumber(index);
    const parsed: Record<string, unknown> = {};
    let rowOk = true;

    for (const column of spec.columns) {
      const result = coerce(raw[column.name], column, spec, line);
      if ('error' in result) {
        issues.push(result.error);
        rowOk = false;
        continue;
      }
      parsed[column.name] = result.value;
    }

    if (!rowOk) return;

    const identity = spec.primaryKey.map((name) => String(parsed[name] ?? ''));
    const key = identity.join(' ');
    if (keys.has(key)) {
      issues.push({
        severity: 'error',
        sheet: spec.sheet,
        row: line,
        column: spec.primaryKey.join(' + '),
        message: `Duplicate ${spec.primaryKey.join(' + ')} "${identity.join(', ')}".`,
      });
      return;
    }

    keys.add(key);
    out.push(parsed);
  });

  return { rows: out, issues, keys };
}

type Coerced = { value: unknown } | { error: ImportIssue };

function fail(spec: SheetSpec, column: ColumnSpec, row: number, message: string): Coerced {
  return {
    error: { severity: 'error', sheet: spec.sheet, row, column: column.name, message },
  };
}

function isBlank(cell: RawCell): boolean {
  return (
    cell === null || cell === undefined || (typeof cell === 'string' && cell.trim() === '')
  );
}

function coerce(cell: RawCell, column: ColumnSpec, spec: SheetSpec, row: number): Coerced {
  if (isBlank(cell)) {
    if (column.required) {
      return fail(spec, column, row, `"${column.name}" is required but empty.`);
    }
    return { value: null };
  }

  switch (column.kind) {
    case 'id':
    case 'string':
    case 'text':
      return { value: String(cell).trim() };

    case 'int':
    case 'float': {
      const value = typeof cell === 'number' ? cell : Number(String(cell).trim());
      if (!Number.isFinite(value)) {
        return fail(spec, column, row, `"${String(cell)}" is not a number.`);
      }
      if (column.kind === 'int' && !Number.isInteger(value)) {
        return fail(spec, column, row, `"${String(cell)}" must be a whole number.`);
      }
      if (column.min !== undefined && value < column.min) {
        return fail(spec, column, row, `${value} is below the minimum of ${column.min}.`);
      }
      if (column.max !== undefined && value > column.max) {
        return fail(spec, column, row, `${value} is above the maximum of ${column.max}.`);
      }
      return { value };
    }

    case 'bool': {
      if (typeof cell === 'boolean') return { value: cell };
      // `t`/`f` are what a `COPY ... TO CSV` out of PostgreSQL writes, and a CSV extract
      // from the retired database is a first-class input here — rejecting it would fail
      // on the most obvious file anyone could bring.
      const text = String(cell).trim().toLowerCase();
      if (['true', 't', 'yes', 'y', '1'].includes(text)) return { value: true };
      if (['false', 'f', 'no', 'n', '0'].includes(text)) return { value: false };
      return fail(spec, column, row, `"${String(cell)}" is not true/false.`);
    }

    case 'date':
    case 'dateOrNull': {
      const date = toDate(cell);
      if (!date) return fail(spec, column, row, `"${String(cell)}" is not a date.`);
      return { value: date.toISOString() };
    }

    case 'enum': {
      const text = String(cell).trim();
      const canonical = canonicalEnum(text, column.values ?? []);
      if (!canonical) {
        const allowed = (column.values ?? []).join(', ');
        return fail(spec, column, row, `"${text}" is not one of: ${allowed}.`);
      }
      return { value: canonical };
    }

    default:
      return { value: String(cell) };
  }
}

/** `2026-08-22 19:37:21.269` and `2026-08-22T19:37:21` — a time with no zone on it. */
const ZONELESS_DATETIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

/**
 * A date cell arrives as a real Date (SheetJS `cellDates` on a formatted column), as an
 * ISO-ish string, or as an Excel serial number when the column was never formatted as a
 * date. All three have to work: the third is what a CSV round trip through a spreadsheet
 * editor usually produces, and rejecting it would look like a corrupt file.
 *
 * A TIMESTAMP WITH NO ZONE IS READ AS UTC, which is not what JavaScript does — `new
 * Date('2026-08-22 19:37:21')` is parsed in the reader's local time. That default is wrong
 * for this product: the file is the database now, so the same workbook opened in Mumbai
 * and in London has to describe the same instants, and `COPY ... TO CSV` out of PostgreSQL
 * writes exactly this zoneless shape for every timestamp column. Left alone it shifted the
 * whole status history by the local offset and dragged every schedule-derived velocity
 * score with it. A bare `YYYY-MM-DD` needs no help — the spec already reads those as UTC.
 */
function toDate(cell: RawCell): Date | null {
  if (cell instanceof Date) return Number.isNaN(cell.getTime()) ? null : cell;

  if (typeof cell === 'number') {
    // Excel's epoch is 1899-12-30, which absorbs its 1900 leap-year bug.
    const date = new Date(Math.round((cell - 25569) * 86400 * 1000));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const text = String(cell).trim();
  const date = new Date(ZONELESS_DATETIME.test(text) ? `${text.replace(' ', 'T')}Z` : text);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Accepts the Prisma member name or the old database's display string. */
function canonicalEnum(text: string, values: readonly string[]): string | null {
  const exact = values.find((value) => value === text);
  if (exact) return exact;

  const key = text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const aliased = ENUM_ALIASES[key];
  if (aliased && values.includes(aliased)) return aliased;

  return values.find((value) => value.toLowerCase().replace(/[^a-z0-9]/g, '') === key) ?? null;
}

/**
 * Defaults applied here rather than in `coerce`, because they depend on the row's POSITION.
 *
 * `projects.createdAt` is the important one: stands, liveries and departure-board rows are
 * allocated by fleet index, and the index comes from sorting on createdAt. A workbook that
 * omits it still has to produce a stable, append-only order, so the row's position in the
 * sheet becomes its creation time, spaced a second apart.
 */
function assemble(accepted: Map<SheetKey, Record<string, unknown>[]>): Dataset {
  const epoch = Date.UTC(2000, 0, 1);
  const synthesized = (index: number) => new Date(epoch + index * 1000).toISOString();

  const projects = (accepted.get('projects') ?? []).map((row, index) => ({
    ...row,
    createdAt: row.createdAt ?? synthesized(index),
    projectType: row.projectType ?? null,
  }));

  const employees = (accepted.get('employees') ?? []).map((row, index) => ({
    ...row,
    createdAt: row.createdAt ?? synthesized(index),
    isAvailableForAssignment: row.isAvailableForAssignment ?? true,
  }));

  const technologies = (accepted.get('technologies') ?? []).map((row) => ({
    ...row,
    isModern: row.isModern ?? false,
  }));

  const projectEmployees = (accepted.get('projectEmployees') ?? []).map((row, index) => ({
    ...row,
    assignedAt: row.assignedAt ?? synthesized(index),
  }));

  const projectStatusHistory = (accepted.get('projectStatusHistory') ?? []).map(
    (row, index) => ({
      ...row,
      id: row.id ?? `history-${index}`,
      changedAt: row.changedAt ?? synthesized(index),
    }),
  );

  const asRows = <T>(rows: Record<string, unknown>[]): T[] => rows as unknown as T[];

  return {
    businessCapabilities: asRows(accepted.get('businessCapabilities') ?? []),
    employees: asRows(employees),
    employeeSkills: asRows(accepted.get('employeeSkills') ?? []),
    technologies: asRows(technologies),
    projects: asRows(projects),
    projectTechnologies: asRows(accepted.get('projectTechnologies') ?? []),
    projectEmployees: asRows(projectEmployees),
    projectStatusHistory: asRows(projectStatusHistory),
    features: asRows(accepted.get('features') ?? []),
    featureTechnologies: asRows(accepted.get('featureTechnologies') ?? []),
  };
}
