---
name: implement-phase
description: Implement the next (or a named) roadmap phase from CLAUDE.md's Roadmap section, following the layer boundaries and conventions also in CLAUDE.md. Use when asked to work on "the next phase", "Phase N", or any roadmap item.
---

Work phase-by-phase against `CLAUDE.md`'s Roadmap section, never freelancing scope outside the named phase. `CLAUDE.md` is already loaded as project context — this skill is the checklist for turning that context into a correct, in-scope change. (There is no separate `ARCHITECTURE.md` — all architecture/roadmap content was consolidated into `CLAUDE.md`; don't look for or recreate it.)

## 1. Identify the phase

- Read the Roadmap section in `CLAUDE.md`. Phases marked ✅ are done. If the user didn't name a phase, the target is the first phase without a ✅.
- Use that phase's roadmap bullet (plus any sub-bullet, e.g. "Depth pass" or "Real-domain schema reframe") as its scope.
- Cross-check the phase against the relevant Architecture subsections it draws on (e.g. a camera/state-machine phase → State machine / 3D mechanics, a backend phase → Backend & AI, a data-model change → Data model) so the implementation matches the documented design instead of improvising it.

## 2. Implement inside the layer boundaries

Before writing code, confirm which of the three siblings (and which layer within `company-airport`) the phase touches, and keep to the ownership table in CLAUDE.md's Architecture > Layer boundaries:

- **React DOM / HUD** (`components/hud/`, `components/ui/`): text, panels, forms. Never touches Three.js objects directly — goes through Zustand.
- **R3F/Three.js scene** (`components/scene/`, `components/experience/`): scene graph, `useFrame` mutation, camera. Never owns business data or makes network calls.
- **NestJS backend**: source of truth for data + status derivation, the only caller of the Python AI service.
- **Zustand** is the only DOM↔R3F bridge; GSAP is the only camera/scene tween owner. Don't invent a second bridge or animation path for a new phase's mechanic — extend the existing slices/`CameraDirector` pattern.

Apply the relevant CLAUDE.md gotchas as you go — in particular the ones that recur on nearly every phase touching these areas: Zustand selectors must not derive new arrays/objects inline; `useFrame` mutation reads the live object off the callback's `state` param, not a top-level `useThree()` destructure; Prisma 7's config split (no inline `datasource` URL, `prisma.config.ts` holds `DATABASE_URL`) is deliberate; `docker compose up -d` must be running before any Prisma/backend command; `Project.status` changes must also insert a `ProjectStatusHistory` row. Skim the rest of CLAUDE.md's Gotchas section for anything specific to the projects this phase touches before you start.

## 3. Verify

Run the checks for whichever project(s) changed (or invoke the `verify-repo` skill for a full cross-project pass): frontend `npx tsc --noEmit && npm run lint && npm run build`; backend needs `docker compose up -d` first, then `npm run build && npm run lint && npm test`; AI service `./.venv/bin/python -m ruff check . && ./.venv/bin/python -m pytest -q`.

For a frontend-visible phase, prefer actually seeing it run (the `run` skill, or a Playwright check per the CLAUDE.md gotcha on browser-verifying) over trusting typecheck/build alone.

## 4. Close out the phase

Per CLAUDE.md's Conventions:

- Commit messages reference the phase, e.g. "Phase 8: refuel/upgrade picker".
- If the phase's scope changed from what the Roadmap describes, or it's now complete, update `CLAUDE.md`'s Roadmap section to match reality — mark the phase ✅ and adjust its bullet if the delivered scope differs from the original one-liner.
- If you discovered a new gotcha or convention while implementing (a workaround, a non-obvious constraint), add it to `CLAUDE.md` under Gotchas/Conventions — don't let it live only in commit history.
