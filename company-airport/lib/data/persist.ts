/**
 * The imported dataset, kept across reloads in IndexedDB.
 *
 * There is no database any more, so without this a project created in the app disappears
 * on the next refresh — which is a regression against what the product used to do, not a
 * simplification. IndexedDB rather than localStorage because a workbook is not bounded by
 * anything the app controls: a large estate serialises past localStorage's ~5 MB quota,
 * and the failure mode there is a silent truncation rather than an error.
 *
 * One database, one store, one key. No schema migrations, no library: the value is a whole
 * `Dataset` and is replaced wholesale, exactly as `hydrate()` replaces the store.
 *
 * EVERY operation resolves rather than rejects. Private-browsing modes, a blocked
 * origin, a full disk and a browser with storage disabled all fail here, and none of them
 * is a reason to take the airport down — the session simply becomes memory-only. The one
 * thing that must never happen is an unhandled rejection inside a React effect.
 */

import type { Dataset } from '@/lib/data/schema';

const DB_NAME = 'company-aerodrome';
const DB_VERSION = 1;
const STORE = 'dataset';
const KEY = 'current';

/** What was stored, alongside enough context for the HUD to say where it came from. */
export interface StoredDataset {
  dataset: Dataset;
  /** File names the dataset was imported from. */
  sourceNames: string[];
  /** ISO timestamp of the import or the last edit. */
  savedAt: string;
}

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      resolve(null);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    // Another tab holding an old version open blocks the upgrade indefinitely; treat that
    // as "no persistence this session" rather than hanging the bootstrap forever.
    request.onblocked = () => resolve(null);
  });
}

export async function loadStoredDataset(): Promise<StoredDataset | null> {
  const db = await openDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
      request.onsuccess = () => resolve((request.result as StoredDataset | undefined) ?? null);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    } finally {
      // Closing is safe to schedule immediately: an in-flight transaction keeps the
      // connection alive until it settles.
      db.close();
    }
  });
}

export async function saveStoredDataset(stored: StoredDataset): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).put(stored, KEY);
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => resolve(false);
      transaction.onabort = () => resolve(false);
    } catch {
      resolve(false);
    } finally {
      db.close();
    }
  });
}

export async function clearStoredDataset(): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const transaction = db.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).delete(KEY);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => resolve();
      transaction.onabort = () => resolve();
    } catch {
      resolve();
    } finally {
      db.close();
    }
  });
}
