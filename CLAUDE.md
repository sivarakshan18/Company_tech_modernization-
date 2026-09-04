# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

The repo root is `AERIS/`. **The application is `company-airport/` — run every npm command from
inside that directory, not from the root.** The root holds only this file, `.claude/`,
`plan-prompt.md` (the original product brief) and `cloned-sites/` (81 MB of `/website-cloner`
output; not application code).

Company Airport is an employee/project/technology directory rendered as a 3D WebGL airport
instead of dashboards. Next.js 16 App Router + React 19 + TS strict + Tailwind v4, with React
Three Fiber / three.js / drei for the scene, GSAP for camera tweens, Zustand for state, SheetJS
for workbooks.

**It is frontend-only. There is no server and no database.** Data arrives as an uploaded Excel
workbook (or CSVs), is parsed and validated in the browser, and lives in memory with IndexedDB
keeping it across reloads. `next dev` and a file are the whole system — nothing else has to be
running. There is exactly one route (`/`, via the `app/(experience)/` route group) and no
`route.ts` handlers.

## Commands

Standard: `npm run dev` / `build` / `start`, `npm run lint` (bare `eslint`, deliberately no
`--fix`), `npx tsc --noEmit`.

The verification suite is the de-facto test suite — there is no test framework, no `*.test.*`
files and no CI. These are hand-rolled assertion scripts that print ok/FAIL lines:

- `npm run verify:dataset` — parses the template workbook through the real parser/validator/
  repository and round-trips it. It also tries to diff against a **retired** NestJS API on
  `:3001`; that half is dead and skips cleanly, so ignore its absence.
- `npm run verify:routes` / `verify:focus` / `verify:lifecycle` / `verify:reception` — geometry,
  camera-framing and lifecycle assertions in plain node, in milliseconds.
- `npm run verify:e2e` — the browser pass. Needs `npm run dev` on :3000 plus a one-time
  `npx playwright install chromium`. Uploads `public/data/aerodrome-data-template.xlsx` and
  drives the real app.

`scripts/verify/` also holds ~19 underscore-prefixed drivers (`_import_drive.mjs`,
`_shot_diff.mjs`, …) run directly with `node`, not wired to npm. See its `README.md`.

`scripts/verify/*.ts` run under node's `--experimental-strip-types`, which **rejects TypeScript
`enum`s** — hence `_store-stub.ts`. That directory is excluded from `tsconfig.json`, so `tsc`
does not cover it.

## Architecture boundaries

Three layers, and the seams are load-bearing:

- **HUD (React DOM)** owns all text, panels and forms as `position:absolute` siblings *over* the
  `<canvas>`, never inside WebGL. It never touches a three.js object.
- **R3F / three.js** owns the scene graph. `useFrame` is the only per-frame mutation site. It
  owns no business data and makes no network calls.
- **`lib/data/`** is the source of truth: parse, validate, hold, write, derive. It knows nothing
  about 3D and never touches React. `lib/api/adapters.ts` is its only consumer — anything new
  that produces domain data must produce the `Api*` shapes so it flows through that one seam.

**Zustand is the only bridge between DOM and R3F** (`subscribeWithSelector` + slice pattern, one
file per slice). **GSAP is the only owner of camera tween sequencing**, driving a plain JS proxy
that `useFrame` applies to the real camera — GSAP never touches an `Object3D`. Continuous
per-frame scalars (explode amount, walk phase, departure progress) stay local to the R3F/GSAP
layer and are never written to Zustand; only discrete, UI-relevant state crosses.

`lib/three/airportLayout.ts` (~1,300 lines) owns **every world coordinate** — zones, runways,
site bounds, camera poses. Read it before touching anything positional; nothing hard-codes a
position or reads another component's constant.

`lib/data/mutate.ts` is the **only** place that writes, and it carries every invariant. Writes
are pure: it takes a `Dataset` and returns a new one, or throws before anything changes. Every
write path must `await` its persistence call — a fire-and-forget save is a data-loss bug when
the file is the database.

## Gotchas

- **Never run `npm run build` while `next dev` is serving.** The production build rewrites
  `.next` under the dev server, which then answers its own chunk requests with 500 and an empty
  body. The page still returns 200 and the HUD still renders — but `<canvas>` is never created
  and every count reads 0, which looks like a data-layer or WebGL failure and is neither. A
  `PreToolUse` hook in `.claude/settings.json` blocks this; if you hit it anyway, `rm -rf .next`
  and relaunch.
- **Every drei `<Instances>` needs `frustumCulled={false}` — for correctness, not performance.**
  three caches an `InstancedMesh`'s bounding sphere on first use and never invalidates it, while
  drei writes matrices in `useFrame`, i.e. after that test. The cached sphere is the one computed
  with every instance at the origin, so the whole block gets culled once the origin leaves the
  frustum. Growing a block's `limit` also does not resize its attribute buffers — put the
  capacity in the `key`.
- **`app/globals.css` pins Tailwind's sources** (`@import "tailwindcss" source(none)` plus
  explicit `@source` for `app`/`components`/`lib`). Automatic detection crawled the 350 MB
  `.next` tree at ~78 s a pass, long enough for Turbopack to SIGKILL the postcss loader and fail
  the build. **Any new directory carrying class names must be added to that `@source` list.**
- **Deleting or moving anything under `app/` can leave stale generated route types.** `tsc
  --noEmit` then fails with `Cannot find module '.../route.js'` from `.next/dev/types/` — nothing
  to do with your code. `rm -rf .next` (dev server stopped) and rebuild. `LayoutProps` is
  generated too, so a bare `tsc --noEmit` against a cleaned `.next` reports it missing until one
  `next build` has run.
- **Never derive a new array or object inside a Zustand selector** (`state => Object.values(...)`).
  A fresh reference every render trips `subscribeWithSelector` into an infinite update loop.
  Select the record or primitive, derive in the component body.
- **Verify scene changes by screenshot, geometry claims in node, data claims with
  `verify:dataset`.** Typechecking proves nothing about a rendered frame: a culled fleet, half an
  aircraft, an unlit black silhouette and a camera framing the back of a hangar all compiled,
  linted and threw nothing. Headless rendering here runs at ~1 fps, so a camera transition can
  take two minutes — give every wait a multi-minute timeout and keep Playwright's
  `deviceScaleFactor` at 1.
- **Aircraft audio is Web Audio, never `<audio loop>`.** The clips in `public/audio/aircraft/`
  are recordings of a *pass*: near-silent open, a 10-15 dB swell with the pitch dropping through
  it, a long fade. Looped whole they play a hole of silence every cycle; looped over the loud
  part they still surge high and low. `lib/audio/aircraftAudio.ts` splices each clip's measured
  steady window into a seamless, level loop — re-measure those windows if a clip changes. Create
  the controller in an effect: its factory touches `window`, and `useState`'s initializer runs
  during SSR and twice under StrictMode.

## Conventions

- Commit messages are free-form; there is no enforced convention.
- Sentence case in UI text. Keep `components/` free of `uppercase` and letter-spaced tracking.
- The HUD contains only controls that actually do something — no placeholder affordances.
- `lib/three/palette.ts` and the `--color-brand-*` tokens in `app/globals.css` mirror each other
  and must be kept in sync.
- Keep this file current: add a new gotcha to the matching section when one is discovered. Do not
  split architecture into a separate `ARCHITECTURE.md` — this file is the only planning doc.
  (Some source comments still cite an `ARCHITECTURE.md`; it does not exist.)
- The full 1,418-line predecessor to this file, with ~1,100 lines of accumulated gotchas, is in
  git history: `git show 5bbd2eb:CLAUDE.md`.
