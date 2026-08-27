'use client';

/**
 * The dataset back out as a workbook, and the browser plumbing that saves a file.
 *
 * This is what replaces the database as the place edits live permanently. IndexedDB keeps a
 * session going across reloads, but it is per-browser and invisible; a project created in
 * the app is only really SAVED once it is back in a file somebody holds. So "Download
 * workbook" is not a convenience feature here, it is the write half of the storage model.
 *
 * Round-tripping is the property that matters: exporting and re-importing must produce the
 * same dataset. Every column is written as a string, in the order `SHEETS` declares, and
 * dates go out as full ISO instants with a `Z` — the importer reads a zoneless timestamp as
 * UTC, but writing one would leave the file's meaning resting on that convention instead of
 * stating it.
 */

import { getDataset } from '@/lib/data/current';
import { SHEETS, type Dataset, type SheetKey } from '@/lib/data/schema';

/** Cells go out as text; the importer does the typing. */
function cell(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return String(value);
}

function sheetRows(dataset: Dataset, key: SheetKey, columns: string[]): string[][] {
  const rows = dataset[key] as unknown as Record<string, unknown>[];
  return rows.map((row) => columns.map((column) => cell(row[column])));
}

export async function buildWorkbook(dataset: Dataset = getDataset()): Promise<Blob> {
  const XLSX = await import('xlsx');
  const book = XLSX.utils.book_new();

  for (const spec of SHEETS) {
    const columns = spec.columns.map((column) => column.name);
    const sheet = XLSX.utils.aoa_to_sheet([
      columns,
      ...sheetRows(dataset, spec.key, columns),
    ]);
    XLSX.utils.book_append_sheet(book, sheet, spec.sheet);
  }

  const bytes = XLSX.write(book, { type: 'array', bookType: 'xlsx' });
  return new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

/**
 * Hand a Blob to the browser's own download flow.
 *
 * The object URL is revoked on the next tick rather than immediately: the click has to have
 * been dispatched before the URL stops resolving, and revoking in the same statement races
 * that in some browsers.
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function downloadText(text: string, fileName: string, mime: string): void {
  downloadBlob(new Blob([text], { type: `${mime};charset=utf-8` }), fileName);
}
