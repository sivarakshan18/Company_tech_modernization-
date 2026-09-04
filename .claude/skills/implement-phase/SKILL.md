---
name: implement-phase
description: Implement a scoped change in company-airport correctly — respecting the HUD/R3F/data layer boundaries, the single-bridge rules, and the repo's verification ladder. Use when asked to build a feature, extend the scene, or work on a named piece of work in this repo.
---

The checklist for turning a scoped request into a correct, in-scope change in `company-airport`.
`CLAUDE.md` is already loaded as project context; this skill is the procedure, not a second copy
of it.

All 39 original roadmap phases shipped and the roadmap index was removed when CLAUDE.md was
trimmed — so **there is no "next phase" to look up.** The scope is whatever the user named. If
they refer to a phase number, resolve it from git history (`git show 5bbd2eb:CLAUDE.md`, the
Roadmap section) rather than guessing.

## 1. Establish scope

Restate what is being built in one sentence before writing code, and do not widen it. If the
request is positional (anything with a world coordinate), read `lib/three/airportLayout.ts`
first — it owns every coordinate in the scene, and a new structure declares a zone rather than
hard-coding a position.

## 2. Implement inside the layer boundaries

Confirm which layer the change touches and stay in it:

- **HUD (`components/hud/`, `components/ui/`)** — text, panels, forms. Never touches a three.js
  object; reads and writes only through Zustand.
- **Scene (`components/scene/`, `components/experience/`)** — scene graph, `useFrame`, camera.
  Owns no business data, makes no network calls.
- **Data (`lib/data/`)** — parse, validate, hold, write, derive. Knows nothing about 3D and never
  touches React. New domain data must come out as the `Api*` shapes so it flows through
  `lib/api/adapters.ts`, the one seam.

Zustand is the only DOM↔scene bridge; GSAP is the only camera-tween owner. Don't invent a second
bridge or animation path — extend the existing slices and the `CameraDirector` pattern.

Recurring traps worth re-checking on almost any change here:

- Zustand selectors must not derive a new array or object inline — it loops.
- `useFrame` reads the live object off the callback's `state` param, never a top-level
  `useThree()` destructure (the lint rule rejects the alternative).
- Every drei `<Instances>` needs `frustumCulled={false}`, and a data-driven `limit` belongs in
  the `key`.
- Any write goes through `lib/data/mutate.ts` and must be awaited; a `status` change must also
  append a `projectStatusHistory` row.

## 3. Verify, in this order

1. `npx tsc --noEmit && npm run lint && npm run build` — from inside `company-airport/`, with no
   dev server running. Or invoke the `verify-repo` skill for the full pass.
2. The node suites relevant to what changed: `verify:routes` and `verify:focus` for geometry or
   camera work, `verify:dataset` for data-layer work, `verify:lifecycle` for status/gating work,
   `verify:reception` for reception siting.
3. **If the change is visible, look at it.** Typecheck and lint prove nothing about a rendered
   frame. Use `npm run verify:e2e` or one of the `scripts/verify/_*.mjs` drivers, and budget for
   ~1 fps headless — a camera transition can take two minutes.

## 4. Close out

- Commit messages are free-form here; there is no enforced convention.
- If you discovered a non-obvious constraint or a workaround, add it to `CLAUDE.md`'s Gotchas
  section under the matching heading. Don't let it live only in commit history — that is the
  whole reason that section exists.
