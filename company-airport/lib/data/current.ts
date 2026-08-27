/**
 * The live dataset, held in a module singleton.
 *
 * Deliberately NOT in Zustand. The store holds the DERIVED view model — `Flight`s with
 * gates and liveries and readiness attached — and rebuilding that from the tables is
 * exactly what `hydrate()` does. Keeping the raw tables in the same store would put two
 * representations of the same data behind one subscription, and every component would have
 * to know which one it was reading. This mirrors what the arrangement was before: Postgres
 * held the rows, the store held the view.
 *
 * Writes go through here so persistence cannot be forgotten at a call site: `setDataset`
 * saves to IndexedDB on every mutation, and it is AWAITED. That matters more than it looks:
 * the save was fire-and-forget at first, so a mutation resolved before its data was durable
 * and reloading in the second or two after an edit silently lost it. IndexedDB work queues
 * behind whatever the main thread is doing — here, rebuilding the store and re-rendering the
 * HUD — and a reload aborts a transaction still in flight. A workbook is the database now;
 * `await updateProjectProgress(...)` has to mean the change is saved.
 *
 * A browser that refuses storage is different from a write that raced: `saveStoredDataset`
 * resolves false rather than throwing, the session continues in memory, and
 * `datasetOrigin().persisted` reports it so the Data panel can say so instead of pretending.
 */

import { saveStoredDataset, type StoredDataset } from '@/lib/data/persist';
import type { Dataset } from '@/lib/data/schema';

let current: Dataset | null = null;
let sourceNames: string[] = [];
let savedAt: string | null = null;
let persisted = true;

export function hasDataset(): boolean {
  return current !== null;
}

/**
 * The dataset, or an error.
 *
 * Every read path is downstream of a successful import, so a caller reaching this with
 * nothing loaded is a bug in the bootstrap rather than a state to render around — the empty
 * airport is driven by the store's own `status`, not by this throwing.
 */
export function getDataset(): Dataset {
  if (!current) throw new Error('No dataset loaded. Import a workbook first.');
  return current;
}

/** Null-safe read, for the few places that legitimately ask before an import. */
export function peekDataset(): Dataset | null {
  return current;
}

export interface DatasetOrigin {
  sourceNames: string[];
  savedAt: string | null;
  /** False once a save has failed — this browser is not keeping the data. */
  persisted: boolean;
}

export function datasetOrigin(): DatasetOrigin {
  return { sourceNames, savedAt, persisted };
}

/**
 * Replace the dataset and persist it.
 *
 * `persist: false` is for the bootstrap restoring what IndexedDB already holds — writing it
 * straight back would only churn the store and move `savedAt` for no change.
 */
/** Forget the loaded dataset. `removeDataset` in session.ts is the whole operation. */
export function clearDataset(): void {
  current = null;
  sourceNames = [];
  savedAt = null;
  persisted = true;
}

export async function setDataset(
  dataset: Dataset,
  origin: { sourceNames?: string[]; persist?: boolean; savedAt?: string } = {},
): Promise<void> {
  current = dataset;
  if (origin.sourceNames) sourceNames = origin.sourceNames;
  savedAt = origin.savedAt ?? new Date().toISOString();

  if (origin.persist === false) return;
  const snapshot: StoredDataset = { dataset, sourceNames, savedAt };
  persisted = await saveStoredDataset(snapshot);
}
