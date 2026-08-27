'use client';

/**
 * The two operations that move a dataset in or out of the running app: importing files, and
 * restoring what IndexedDB already holds.
 *
 * Both end the same way — `setDataset` then `refreshStore()` — because the store is a
 * derived view and there is exactly one way to rebuild it. Keeping that pairing in one
 * place is what stops a future caller from loading tables and forgetting to re-seat the
 * 3D cast, which would leave an airport full of aircraft nobody is crewing.
 */

import { refreshStore } from '@/lib/api/mutations';
import { clearDataset, setDataset } from '@/lib/data/current';
import { parseSourceFiles, ParseError, type SourceFile } from '@/lib/data/parse';
import { clearStoredDataset, loadStoredDataset } from '@/lib/data/persist';
import { validate, type ImportReport } from '@/lib/data/validate';
import { SceneStep, useAppStore } from '@/store';

export interface ImportOutcome {
  ok: boolean;
  report: ImportReport | null;
  /** Set when the file could not be read at all — the report never got built. */
  error: string | null;
}

async function toSourceFiles(files: File[]): Promise<SourceFile[]> {
  return Promise.all(
    files.map(async (file) => ({ name: file.name, buffer: await file.arrayBuffer() })),
  );
}

/**
 * Parse, validate, and — only if the whole file is clean — load it.
 *
 * There is no partial import. A workbook with two unresolvable references is a workbook
 * whose author believes those rows exist, and loading the other 98% would present a
 * confidently wrong airport rather than an error. The report says which sheet, which row
 * and which column, so the fix is in the file rather than in a guess.
 */
export async function importFiles(files: File[]): Promise<ImportOutcome> {
  let report: ImportReport;
  let dataset;

  try {
    const raw = await parseSourceFiles(await toSourceFiles(files));
    const result = validate(raw);
    report = result.report;
    dataset = result.dataset;
  } catch (error) {
    return {
      ok: false,
      report: null,
      error:
        error instanceof ParseError
          ? error.message
          : `Could not read the file: ${error instanceof Error ? error.message : String(error)}`,
    };
  }

  if (!dataset) return { ok: false, report, error: null };

  // A selection belongs to the dataset it was made in. Replacing the dataset with a
  // different workbook leaves `selectedFlightId` pointing at a project that may not exist —
  // the panel guards against that, but the camera would still be framed on a stand nothing
  // is parked at. Reset to the establishing shot, which is where a fresh import starts.
  const store = useAppStore.getState();
  store.selectFlight(null);
  store.selectEmployee(null);
  store.goToStep(SceneStep.OpenAirport);

  await setDataset(dataset, { sourceNames: report.sourceNames });
  await refreshStore();
  return { ok: true, report, error: null };
}

/**
 * Remove the dataset: back to the empty airport the app boots to.
 *
 * IRREVERSIBLE, and it has to be — the browser is the only copy once a workbook has been
 * edited in the app, so this deletes the IndexedDB record as well as the in-memory tables.
 * The control that calls it confirms first and sits next to Download workbook for exactly
 * that reason.
 *
 * The store is emptied through the same `hydrate`/`seatCast` pair every other data change
 * uses, so the scene tears its fleet and crowd down the way it built them. `setStatus` runs
 * AFTER hydrate, because hydrate always reports `ready` — an empty portfolio is a loaded
 * one as far as it is concerned, and the HUD needs to tell "no data" from "no projects".
 */
export async function removeDataset(): Promise<void> {
  await clearStoredDataset();
  clearDataset();

  const store = useAppStore.getState();
  store.selectFlight(null);
  store.selectEmployee(null);
  store.resetFlightSession();
  store.setPortfolioFilter('all');
  store.goToStep(SceneStep.OpenAirport);
  store.hydrate({ employees: [], flights: [], technologies: [], features: [] });
  store.seatCast([], []);
  store.setStatus('empty');
}

/**
 * Restore the dataset from a previous session, if there is one.
 *
 * Returns false when there is nothing stored, which is the app's first-run state: the
 * airport stays empty and the HUD asks for a file. `persist: false` because writing back
 * what was just read would only move `savedAt` for no change.
 */
export async function restoreSession(): Promise<boolean> {
  const stored = await loadStoredDataset();
  if (!stored) {
    useAppStore.getState().setStatus('empty');
    return false;
  }

  await setDataset(stored.dataset, {
    sourceNames: stored.sourceNames,
    savedAt: stored.savedAt,
    persist: false,
  });
  await refreshStore();
  return true;
}
