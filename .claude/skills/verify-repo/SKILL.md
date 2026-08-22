---
name: verify-repo
description: Run the full cross-project verification pass for this monorepo (company-airport, company-airport-api, company-airport-ai) — ensures the local Postgres container is up, then builds/lints/tests each project that has runnable checks. Use after making changes to any of the three projects, or when asked to verify the repo / check everything still works.
---

Run these checks in order, from the `AERIS/` root. Report per-project pass/fail; don't stop early on one project's failure — run all three, then summarize.

## 1. company-airport-api (backend)

```
cd company-airport-api
docker compose ps --status running --format '{{.Name}}' | grep -q postgres || docker compose up -d
npm run build
npm run lint
npm test
```

If `docker compose up -d` was just run, wait a couple seconds before the build/test steps so Postgres finishes accepting connections.

## 2. company-airport (frontend)

```
cd company-airport
npx tsc --noEmit
npm run lint
npm run build
```

## 3. company-airport-ai (AI service)

```
cd company-airport-ai
./.venv/bin/python -m ruff check .
./.venv/bin/python -m pytest -q
```

If `.venv` is missing or broken, recreate it with `python3 -m venv --system-site-packages --without-pip .venv` (see the root CLAUDE.md gotcha on why `--without-pip` is required here), then `./.venv/bin/python -m pip install -r requirements-dev.txt`.

## Reporting

Summarize as a short pass/fail list per project, not a wall of raw command output. Only paste raw output for a command that failed, trimmed to the relevant error.
