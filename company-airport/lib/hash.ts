// Deterministic string hash (no Math.random) shared by every "deterministically
// allocated, not hand-authored per business meaning" placement in this repo — gate
// assignment, destination points, aircraft type — so the same id always lands on the
// same value across renders/reloads/server-and-client.
export function hashToUnitInterval(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
}

export function pickFromHash<T>(seed: string, items: readonly T[]): T {
  const index = Math.floor(hashToUnitInterval(seed) * items.length) % items.length;
  return items[index];
}
