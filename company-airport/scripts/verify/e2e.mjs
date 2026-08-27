// End-to-end verification for the Company Aerodrome.
//
// WHAT THIS IS FOR. `/verify-repo` proves the app builds, lints and typechecks. It cannot
// prove that an aircraft reaches the client's airport, that the tower's numbers match the
// data, or that a held project stays on its stand — and every significant bug in this repo's
// history typechecked cleanly, linted cleanly, threw no console error, and was visible only
// in a rendered frame. This drives the real app in a real browser and checks the claims the
// product actually makes.
//
// GROUND TRUTH IS THE WORKBOOK. There is no database and no API: the driver uploads
// public/data/aerodrome-data-template.xlsx and asserts the UI against the same file, reading
// IndexedDB directly to prove a write is DURABLE rather than merely on screen.
//
// PREREQUISITES
//   * Frontend on 3000 : npm run dev      (nothing else needs to be running)
//   * Chromium once    : npx playwright install chromium
//
//   node scripts/verify/e2e.mjs [--shots-only]
//
// EVERY DOCUMENTED HEADLESS GOTCHA IS ENCODED HERE, and undoing any of them reintroduces a
// specific past failure:
//   * deviceScaleFactor 1. At 1.5 the software renderer blows past GSAP's lagSmoothing
//     threshold, transitions take minutes, and every nav control renders disabled — which
//     looks exactly like broken navigation and is not.
//   * Settle = wait for [data-transitioning] to APPEAR and then DISAPPEAR. Checking straight
//     after goto passes spuriously, in the window before the opening cinematic begins.
//   * Clicks are dispatched with el.click() inside page.evaluate. Playwright's actionability
//     auto-waits hang on this canvas app.
//   * Queries are scoped to data-* hooks, never text. DashboardPanel is ALWAYS mounted, so a
//     document-wide text search finds the invisible dashboard's copy and silently acts on a
//     different project.
//   * This machine renders at roughly one frame per second, so timeouts are minutes and
//     motion is judged by pixel diff rather than by eye.

import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import XLSX from 'xlsx';

const APP = process.env.APP_URL ?? 'http://localhost:3000';
// The ground truth used to be `GET http://localhost:3001/projects`. There is no server: the
// workbook the app imports IS the source of truth, so this reads the same file the driver
// uploads and derives the expected counts from it.
const WORKBOOK =
  process.env.WORKBOOK ?? path.resolve('public/data/aerodrome-data-template.xlsx');
const SHOTS = process.env.SHOT_DIR ?? path.resolve('verification-shots');

const results = [];
function check(label, ok, detail = '') {
  results.push({ label, ok, detail });
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? ` — ${detail}` : ''}`);
}
const log = (m) => console.log(`\n== ${m} ==`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Wait for the camera to actually finish moving. */
async function settle(page, { expectStart = true, timeout = 240000 } = {}) {
  const started = Date.now();
  if (expectStart) {
    // The transition may not have begun yet; a check run immediately after a click passes
    // spuriously in that window.
    try {
      await page.waitForSelector('[data-transitioning]', { timeout: 8000 });
    } catch {
      /* already settled, or the step did not change — both fine */
    }
  }
  await page.waitForSelector('[data-transitioning]', { state: 'detached', timeout });
  return Date.now() - started;
}

async function clickHook(page, selector) {
  const found = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    el.click();
    return true;
  }, selector);
  if (!found) throw new Error(`hook not found: ${selector}`);
  return found;
}

async function readHook(page, selector, attr) {
  return page.evaluate(
    ([sel, a]) => {
      const el = document.querySelector(sel);
      return el ? el.getAttribute(a) : null;
    },
    [selector, attr],
  );
}

/**
 * Select a project through the Control Tower's clearance queue.
 *
 * This replaced the bottom progress strip, which was removed from the interface. The queue
 * is the one surface that lists EVERY project, so it is the only DOM route to an arbitrary
 * one; clicking a row selects it and leaves the tower for it.
 */
async function selectProject(page, flightId) {
  await clickHook(page, '[data-rail-item="dashboard"]');
  await settle(page);
  await sleep(1500);
  await clickHook(page, `[data-tower-project="${flightId}"]`);
  await settle(page);
}

async function shot(page, name, dwellMs = 9000) {
  // A dwell, not an assumption: at ~1 fps a screenshot taken immediately after a settle can
  // catch a frame mid-composite, and a fully black frame has been observed between two runs
  // that both rendered correctly.
  await sleep(dwellMs);
  const file = path.join(SHOTS, `${name}.png`);
  await page.screenshot({ path: file });
  console.log(`       shot: ${name}.png`);
  return file;
}

/**
 * The persisted dataset, read straight out of IndexedDB.
 *
 * This replaces the old `fetch(`${API}/projects`)` assertions, and it is a STRONGER check
 * than they were: it proves the write is durable, not merely that it reached a store the
 * next reload would rebuild from something else. A fire-and-forget save that raced a reload
 * was a real bug here.
 */
const storedProjects = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const open = indexedDB.open('company-aerodrome', 1);
        open.onerror = () => resolve(null);
        open.onblocked = () => resolve(null);
        open.onsuccess = () => {
          const db = open.result;
          const request = db
            .transaction('dataset', 'readonly')
            .objectStore('dataset')
            .get('current');
          request.onsuccess = () => {
            const value = request.result;
            db.close();
            resolve(
              value
                ? {
                    projects: value.dataset.projects,
                    history: value.dataset.projectStatusHistory,
                  }
                : null,
            );
          };
          request.onerror = () => {
            db.close();
            resolve(null);
          };
        };
      }),
  );

async function main() {
  await mkdir(SHOTS, { recursive: true });

  // ── Phase A: the workbook is the ground truth ───────────────────────────────
  //
  // Soft-deleted rows are excluded here exactly as the data layer excludes them, and the
  // enum cells are read leniently for the same reason the importer is: a workbook dumped
  // from the old database carries the mapped display strings.
  log('Phase A — workbook ground truth');
  const book = XLSX.read(readFileSync(WORKBOOK), { type: 'buffer', raw: true });
  const sheet = (name) => XLSX.utils.sheet_to_json(book.Sheets[name], { defval: null });
  const alive = (rows) => rows.filter((row) => !row.deletedAt);
  const enumIs = (value, member) =>
    String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '') === member.toLowerCase();

  const projects = alive(sheet('projects'));
  const employees = alive(sheet('employees'));
  const technologies = alive(sheet('technologies'));
  check('workbook readable', projects.length > 0, `${projects.length} projects`);

  const IN_PROGRESS = ['Planning', 'OnTrack', 'Active'];
  const truth = {
    projects: projects.length,
    active: projects.filter((p) => IN_PROGRESS.some((s) => enumIs(p.status, s))).length,
    deliveries: projects.filter((p) => enumIs(p.status, 'Delivered')).length,
    crew: employees.length,
    teams: new Set(employees.map((e) => e.team).filter(Boolean)).size,
    technologies: technologies.length,
    client: projects.filter((p) => enumIs(p.projectType, 'ClientProject')).length,
    product: projects.filter((p) => enumIs(p.projectType, 'CompanyProduct')).length,
  };
  console.log('       truth:', JSON.stringify(truth));

  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    // MANDATORY. See the header.
    deviceScaleFactor: 1,
  });
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  try {
    log('Opening the experience (the cinematic settle is unavoidable and slow)');
    await page.goto(APP, { waitUntil: 'domcontentloaded', timeout: 120000 });
    const openMs = await settle(page);
    check('opening cinematic settles', true, `${(openMs / 1000).toFixed(1)}s`);

    // The app boots empty and asks for data — import before asserting anything about the
    // portfolio. A session that already has one skips straight past this.
    if ((await readHook(page, '[data-data-status]', 'data-data-status')) === 'empty') {
      log('Importing the workbook');
      await clickHook(page, '[data-import-card]');
      const fileInput = await page.waitForSelector('[data-import-input]', {
        state: 'attached',
        timeout: 60000,
      });
      await fileInput.setInputFiles(WORKBOOK);
      const imported = await page.waitForSelector('[data-import-result="ok"]', {
        timeout: 120000,
      }).catch(() => null);
      check('the workbook imports', Boolean(imported));
      await clickHook(page, '[aria-label="Close data panel"]');
      await settle(page);
    }

    await shot(page, '01-overview', 12000);

    // ── Phase B: the tower's numbers must equal the workbook ──────────────────
    log('Phase B — Control Tower vs the workbook');
    await clickHook(page, '[data-rail-item="dashboard"]');
    await settle(page);
    await sleep(2500);
    const towerStats = await page.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll('[data-tower-stat]')].map((el) => [
          el.getAttribute('data-tower-stat'),
          el.getAttribute('data-tower-stat-value'),
        ]),
      ),
    );
    console.log('       tower:', JSON.stringify(towerStats));
    for (const key of Object.keys(truth)) {
      if (towerStats[key] === undefined) continue;
      check(`tower "${key}" matches the workbook`, String(truth[key]) === towerStats[key], `file=${truth[key]} ui=${towerStats[key]}`);
    }
    await shot(page, '07-control-tower');

    // ── Phase C: fleet, selection and the project panel ───────────────────────
    log('Phase C — fleet and project selection');
    const firstFlightId = await readHook(page, '[data-tower-project]', 'data-tower-project');
    check('the tower lists every project', Boolean(firstFlightId), firstFlightId ?? 'none');

    await clickHook(page, '[data-rail-item="fleet"]');
    await settle(page);
    await shot(page, '02-fleet');

    await selectProject(page, firstFlightId);
    const panelId = await readHook(page, '[data-project-panel]', 'data-project-panel');
    check('selecting a project opens its panel', panelId === firstFlightId, `${panelId}`);
    await shot(page, '03-single-flight');

    // Phase D — one project's progress, from the workbook to the panel that shows it.
    log('Phase D — single source of truth for progress');
    const fileProject = projects.find((p) => String(p.id) === firstFlightId);
    const uiProgress = await readHook(page, '[data-project-panel]', 'data-progress-pct');
    check(
      'panel progress equals the workbook',
      fileProject && String(Math.round(Number(fileProject.completionPct))) === uiProgress,
      `file=${fileProject?.completionPct} ui=${uiProgress}`,
    );

    // ── Phase E: the exploded breakdown ───────────────────────────────────────
    log('Phase E — technology breakdown');
    await clickHook(page, '[data-open-breakdown]');
    await settle(page);
    await shot(page, '04-breakdown');

    // ── Phase F: takeoff, readiness and the delivery run ──────────────────────
    log('Phase F — readiness and the delivery run');
    // Prefer a ready project so the full delivery run can be observed.
    // Never a Delivered project: its journey is already recorded, so step 9 opens on the
    // destination stand and there is no flight left for this phase to observe.
    //
    // Readiness is DERIVED, so the workbook cannot supply it — it is read off the tower's
    // clearance queue, which publishes the same decision the physics obeys.
    const queue = await page.$$eval('[data-tower-project]', (nodes) =>
      nodes.map((node) => ({
        id: node.getAttribute('data-tower-project'),
        level: node.getAttribute('data-tower-readiness'),
      })),
    );
    const byId = new Map(projects.map((row) => [String(row.id), row]));
    const pick = (level, extra = () => true) => {
      const hit = queue.find(
        (row) => row.level === level && byId.has(row.id) && extra(byId.get(row.id)),
      );
      return hit ? byId.get(hit.id) : undefined;
    };

    console.log(
      '       readiness:',
      queue
        .slice(0, 12)
        .map((row) => `${byId.get(row.id)?.code ?? row.id}=${row.level ?? '?'}`)
        .join(' '),
    );

    const readyProject = pick('ready', (row) => !enumIs(row.status, 'Delivered'));
    const holdProject = pick('hold');

    // How many history rows this project already has — the progress write must add none.
    const historyBefore = readyProject
      ? sheet('project_status_history').filter((row) => row.projectId === readyProject.id)
          .length
      : 0;

    if (holdProject) {
      await selectProject(page, holdProject.id);
      // The right panel renders ONLY the active tab, and [data-takeoff] lives on Overview.
      // Coming from the breakdown the panel is on another tab, so the hook is legitimately
      // absent until we go back — reading it blind reports a missing button as a passing
      // "not disabled".
      await clickHook(page, '[data-panel-tab="overview"]');
      await sleep(1200);
      const takeoffDisabled = await page.evaluate(() => {
        const el = document.querySelector('[data-takeoff]');
        return el ? el.hasAttribute('disabled') : null;
      });
      check('a grounded project cannot be sent to take off', takeoffDisabled === true, `disabled=${takeoffDisabled}`);
      // ClearanceBanner is scoped to the two modes where readiness stops being a label and
      // becomes physics (Optimization and TakeoffDestination) — it is not chrome that
      // follows the selection around, so it must be looked for where it lives.
      // Optimize was removed from the panel with the rest of the execution velocity
      // reporting; Test flight is now the way into the Optimization mode (it tows the
      // aircraft to the validation stand and reads the same readiness verdict aloud).
      await clickHook(page, '[data-test-flight]');
      await settle(page);
      const banner = await readHook(page, '[data-clearance-banner]', 'data-clearance-banner');
      check('the grounded project explains itself', banner === 'hold', `banner=${banner}`);
    } else {
      check('a grounded project exists to test', false, 'no hold project in the portfolio — skipped');
    }

    if (readyProject) {
      await selectProject(page, readyProject.id);
      await clickHook(page, '[data-panel-tab="overview"]');
      await sleep(1200);

      // THE COMPLETION GATE. A project is fit to fly (readiness) and finished (completion)
      // are different questions, and deployment needs both — so this phase now walks the
      // project to 100% first. It used to fly a 72% project to the client and then note that
      // the delivery was correctly refused; with the gate in place that same click lands on a
      // disabled button and is silently dropped, which looks exactly like a broken driver.
      const startPct = readyProject.completionPct;
      if (startPct < 100) {
        const blockedBefore = await page.evaluate(() => {
          const el = document.querySelector('[data-takeoff]');
          return el ? el.hasAttribute('disabled') : null;
        });
        check('an unfinished project cannot deploy', blockedBefore === true, `disabled=${blockedBefore}`);

        await page.evaluate((id) => {
          const input = document.querySelector(`[data-progress-input="${id}"]`);
          if (!input) return;
          // React tracks the value on the node, so a plain assignment is swallowed.
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          setter.call(input, '100');
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }, readyProject.id);
        await sleep(600);
        await clickHook(page, '[data-set-progress]');
        await sleep(7000);

        const stored = await storedProjects(page);
        const progressRow = stored?.projects.find((p) => p.id === readyProject.id);
        check('progress is persisted', progressRow?.completionPct === 100, `${progressRow?.completionPct}%`);
        check(
          'and recording progress writes no status-history row',
          (stored?.history ?? []).filter((h) => h.projectId === readyProject.id).length ===
            historyBefore,
        );
      }

      // Validation before deployment — the server's own readiness, asked for on demand.
      // Click-and-poll WITH retry: right after the progress write, `busy` can still be held
      // for longer than any fixed sleep (applyProgress awaits a full refreshStore under
      // load), and a click on a disabled button is silently dropped — which reads exactly
      // like a broken verdict. Re-clicking an enabled button is idempotent.
      let verdict = null;
      for (let attempt = 0; attempt < 6 && verdict === null; attempt += 1) {
        await clickHook(page, '[data-test-flight]');
        for (let i = 0; i < 14 && verdict === null; i += 1) {
          verdict = await readHook(page, '[data-test-flight-result]', 'data-test-flight-result');
          if (verdict === null) await sleep(500);
        }
      }
      check('test flight returns a real verdict', verdict !== null, `verdict=${verdict}`);

      await clickHook(page, '[data-takeoff]');
      await settle(page);

      // The WHOLE journey — company aerodrome, client hand-over, onward leg, destination —
      // observed through DISCRETE state rather than a guessed wait. Assertions are on the
      // SET of states seen, never on the exact chain: at ~1 fps a state can be written and
      // superseded between two drawn frames, so intermediate states may legitimately be
      // skipped in the record while the journey still flew through them.
      const seen = new Set();
      const deadline = Date.now() + 420000;
      let state = null;
      let midRunTakeoffDisabled = null;
      while (Date.now() < deadline) {
        state = await readHook(page, '[data-departure-state]', 'data-departure-state');
        if (state) seen.add(state);
        if (state === 'atDestination' || state === 'delivered') break;
        if (seen.has('airborne') && !seen.has('landing')) await shot(page, '05-runway-departure', 0);
        if (seen.has('boarding') && !seen.has('onward')) await shot(page, '06a-client-boarding', 0);
        // Duplicate-click protection: while the journey runs, Take off must be disabled.
        if (midRunTakeoffDisabled === null && seen.has('airborne')) {
          midRunTakeoffDisabled = await page.evaluate(() => {
            const el = document.querySelector('[data-takeoff]');
            return el ? el.hasAttribute('disabled') : null;
          });
        }
        // POLL FASTER THAN THE SHORTEST STATE, not faster than the frame rate.
        // The client-side ground phase (touchdown -> stand) is about 5% of the route, and at
        // ~1 fps a single frame advances ~4% of it — so at 1500 ms this stepped straight over
        // 'landing' and reported a flight that never touched down. The route verifier proves
        // the touchdown geometrically; this is what proves the app actually reaches it.
        await sleep(300);
      }
      console.log('       states seen:', [...seen].join(' -> '));
      check('the aircraft taxis', seen.has('taxiing'));
      check('the aircraft gets airborne', seen.has('airborne'));
      check('the aircraft reaches the client', seen.has('landing') || seen.has('arrived') || seen.has('boarding'), [...seen].join(','));
      check(
        'the client receives and boards',
        seen.has('arrived') || seen.has('boarding'),
        [...seen].join(','),
      );
      check(
        'the onward leg flies',
        seen.has('onward') || seen.has('finalApproach') || seen.has('atDestination') || seen.has('delivered'),
        [...seen].join(','),
      );
      check(
        'the journey ends at the destination',
        seen.has('atDestination') || seen.has('delivered'),
        [...seen].join(','),
      );
      check('take off is locked mid-run', midRunTakeoffDisabled === true, `disabled=${midRunTakeoffDisabled}`);
      await shot(page, '06-destination-arrival');

      // The AUTOMATIC delivery record, and the persisted change it makes. The store and
      // IndexedDB are both written behind the mutation, so poll — never one read.
      let row = null;
      let history = [];
      const dbDeadline = Date.now() + 60000;
      while (Date.now() < dbDeadline) {
        const after = await storedProjects(page);
        row = after?.projects.find((p) => p.id === readyProject.id) ?? null;
        history = (after?.history ?? []).filter((h) => h.projectId === readyProject.id);
        if (row?.status === 'Delivered') break;
        await sleep(2000);
      }
      check('the delivery is recorded automatically', row?.status === 'Delivered', `status=${row?.status}`);
      check('the delivery date is stamped', Boolean(row?.actualDeliveryDate), String(row?.actualDeliveryDate));
      check(
        'a status-history row is written',
        history.some((h) => h.status === 'Delivered'),
      );
      const toastState = await readHook(page, '[data-delivery-toast]', 'data-delivery-toast');
      check('the recorder toast confirms it', toastState === 'recorded', `toast=${toastState}`);
      await shot(page, '08-delivered');

      // Every surface tells the same story.
      const finalStage = await readHook(page, '[data-lifecycle-stage]', 'data-lifecycle-stage');
      check('the lifecycle chip reads delivered', finalStage === 'delivered', `stage=${finalStage}`);
      await clickHook(page, '[data-rail-item="dashboard"]');
      await sleep(9000);
      const stageSum = await page.evaluate(() =>
        [...document.querySelectorAll('[data-tower-stat^="lifecycle-"]')]
          .reduce((n, el) => n + Number(el.getAttribute('data-tower-stat-value') ?? 0), 0));
      const towerTotal = await readHook(page, '[data-tower-stat="projects"]', 'data-tower-stat-value');
      check(
        'the tower lifecycle counts partition the portfolio',
        Number(stageSum) === Number(towerTotal),
        `${stageSum} = ${towerTotal}`,
      );
    } else {
      check('a ready project exists to fly', false, 'no ready project in the portfolio — skipped');
    }

    check('no uncaught page errors', consoleErrors.length === 0, consoleErrors.slice(0, 2).join(' | '));
  } finally {
    await browser.close();
  }

  const failed = results.filter((r) => !r.ok);
  await writeFile(
    path.join(SHOTS, 'results.json'),
    JSON.stringify({ ranAt: new Date().toISOString(), results }, null, 2),
  );
  console.log(
    failed.length === 0
      ? `\nAll ${results.length} checks passed. Shots in ${SHOTS}`
      : `\n${failed.length} of ${results.length} checks FAILED. Shots in ${SHOTS}`,
  );
  process.exit(failed.length === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error('\ndriver crashed:', error);
  process.exit(2);
});
