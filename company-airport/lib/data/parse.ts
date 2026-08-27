/**
 * File bytes -> raw rows, one array per sheet. No validation happens here.
 *
 * SheetJS reads .xlsx AND .csv, so one dependency covers both input formats the product
 * accepts and there is no second parser to keep in step. It is loaded through a dynamic
 * import so it lands in its own chunk rather than in the boot bundle — nothing needs it
 * until somebody actually opens a file.
 *
 * Two input shapes are supported, and they normalize to the same thing:
 *   * ONE .xlsx workbook whose worksheets are named for the entities.
 *   * SEVERAL .csv files whose BASE NAMES are the entity names (projects.csv, ...).
 *
 * Takes `{name, buffer}` rather than a browser `File` so the same code runs under node —
 * the template generator and scripts/verify both parse workbooks outside a browser.
 */

import { SHEETS } from '@/lib/data/schema';

export interface SourceFile {
  /** File name including extension; the base name identifies a CSV's sheet. */
  name: string;
  buffer: ArrayBuffer;
}

/** A cell as it came out of the file: string, number, boolean, Date, or absent. */
export type RawCell = string | number | boolean | Date | null | undefined;
export type RawRow = Record<string, RawCell>;

export interface RawSheets {
  /** Keyed by the sheet name as declared in SHEETS. */
  tables: Map<string, RawRow[]>;
  /** Sheet/file names found in the input that no spec claims — reported, not fatal. */
  unknownSheets: string[];
  /** Which files were read, for the import summary. */
  sourceNames: string[];
}

const KNOWN_SHEETS = new Set(SHEETS.map((spec) => spec.sheet));

/**
 * Sheet names are matched loosely: case, spaces, hyphens and underscores are all ignored,
 * so "Project Technologies", "project-technologies" and "projectTechnologies" all resolve
 * to `project_technologies`. A workbook a human maintained should not fail on a capital.
 */
function canonicalSheetName(raw: string): string | null {
  const key = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const spec of SHEETS) {
    if (spec.sheet.replace(/[^a-z0-9]/g, '') === key) return spec.sheet;
  }
  return null;
}

function baseName(fileName: string): string {
  const withoutPath = fileName.split(/[\\/]/).pop() ?? fileName;
  return withoutPath.replace(/\.[^.]+$/, '');
}

function isCsv(fileName: string): boolean {
  return /\.csv$/i.test(fileName);
}

export class ParseError extends Error {}

export async function parseSourceFiles(files: SourceFile[]): Promise<RawSheets> {
  if (files.length === 0) throw new ParseError('No file selected.');

  const XLSX = await import('xlsx');

  const tables = new Map<string, RawRow[]>();
  const unknownSheets: string[] = [];

  for (const file of files) {
    // `cellDates` hands back real Dates for date-formatted cells instead of Excel serial
    // numbers. Without it every date column arrives as a five-digit number and the
    // validator has to guess whether 45000 is a day count or somebody's headcount.
    const workbook = XLSX.read(file.buffer, { type: 'array', cellDates: true });

    if (isCsv(file.name)) {
      // A CSV is a single anonymous sheet; the FILE NAME says which table it is.
      const canonical = canonicalSheetName(baseName(file.name));
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) continue;
      const rows = readSheet(XLSX, workbook.Sheets[sheetName]);
      if (canonical) mergeInto(tables, canonical, rows);
      else unknownSheets.push(baseName(file.name));
      continue;
    }

    for (const sheetName of workbook.SheetNames) {
      const canonical = canonicalSheetName(sheetName);
      const rows = readSheet(XLSX, workbook.Sheets[sheetName]);
      if (canonical) mergeInto(tables, canonical, rows);
      else if (rows.length > 0) unknownSheets.push(sheetName);
    }
  }

  if (tables.size === 0) {
    throw new ParseError(
      `No recognised sheets found. Expected worksheets (or .csv files) named: ${[...KNOWN_SHEETS].join(', ')}.`,
    );
  }

  return { tables, unknownSheets, sourceNames: files.map((file) => file.name) };
}

function mergeInto(tables: Map<string, RawRow[]>, sheet: string, rows: RawRow[]): void {
  const existing = tables.get(sheet);
  if (existing) existing.push(...rows);
  else tables.set(sheet, rows);
}

type XlsxModule = typeof import('xlsx');

/**
 * Row 1 is the header, exactly as the format documents — no decorative title rows.
 *
 * `defval: null` keeps a blank cell in the object rather than dropping the key, which is
 * what makes "the column exists but this row left it empty" distinguishable from "the
 * column is missing entirely". The validator needs that difference to report a missing
 * COLUMN once instead of once per row.
 */
function readSheet(XLSX: XlsxModule, sheet: unknown): RawRow[] {
  if (!sheet) return [];
  const rows = XLSX.utils.sheet_to_json<RawRow>(sheet as never, {
    defval: null,
    raw: true,
    blankrows: false,
  });
  return rows.map(trimKeys).filter((row) => !isBlankRow(row));
}

/** Spreadsheet headers pick up trailing spaces that are invisible in the editor. */
function trimKeys(row: RawRow): RawRow {
  const out: RawRow = {};
  for (const [key, value] of Object.entries(row)) {
    out[key.trim()] = value;
  }
  return out;
}

function isBlankRow(row: RawRow): boolean {
  return Object.values(row).every(
    (value) => value === null || value === undefined || value === '',
  );
}
