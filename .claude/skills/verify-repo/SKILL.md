---
name: verify-repo
description: Run the full verification pass for this repo (company-airport) — typecheck, lint and build the app, then the node-level data and geometry suites. Use after making changes, or when asked to verify the repo / check everything still works.
---

Run these from `AERIS/company-airport`. **Nothing else needs to be running** — the app is
frontend-only: no Docker, no PostgreSQL, no API server, no Python service.

## 1. Compile

```
npx tsc --noEmit
npm run lint
npm run build
```

If `tsc` reports missing modules under `.next/dev/types` or a missing `LayoutProps`, the
generated route types are stale: stop any dev server, `rm -rf .next`, and run `npm run build`
once before `tsc`.

## 2. The node suites

Fast (milliseconds to seconds), and they cover the claims a build cannot:

```
npm run verify:dataset     # the workbook -> the same answers the retired database gave
npm run verify:routes      # departure/delivery/taxi geometry
npm run verify:focus       # click-to-focus bounds and camera framing
npm run verify:reception    # the client reception's siting and its roads
npm run verify:lifecycle   # 2,880 cases: the lifecycle stage function is total
```

`verify:dataset` has a comparison half that needs the retired NestJS API on :3001. Those
directories are gone from the working tree, so it skips that half with a message and the rest
still runs. To re-run it: `git checkout HEAD -- company-airport-api`, `docker compose up -d`,
`npm run start` from there.

## 3. The browser pass

Proves what the above cannot: that an aircraft actually reaches the client's airport.

```
npm run dev                              # in another shell
npx playwright install chromium          # once
npm run verify:e2e                       # uploads the template workbook, then drives the app
node scripts/verify/_import_drive.mjs    # first-run import + durability + no backend calls
```

Both are slow — this machine renders at roughly one frame per second headless, so a single
camera transition can take two minutes. `verify:e2e` writes screenshots to
`verification-shots/`.

## Reporting

Summarize as a short pass/fail list, not a wall of raw output. Only paste raw output for a
command that failed, trimmed to the relevant error.
