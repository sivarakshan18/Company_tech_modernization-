// Ad hoc driver: proves the delivery run's aircraft sound is wired to the REAL flight FSM,
// not a guess. Not part of `npm run verify:*` — run directly with node, same convention as
// this directory's other underscore-prefixed drivers (see README.md).
//
// It drives an actual delivery run exactly the way scripts/verify/e2e.mjs does (Control
// Tower -> select a ready project -> Test flight -> Take off), polls [data-departure-state]
// the same way, and in parallel watches every <audio> element under /audio/aircraft/ for
// play/pause/volume changes. It then asserts each state was accompanied by the RIGHT clip
// audibly playing, and that parked/terminal states play nothing.
//
//   PREREQUISITES: npm run dev on :3000 (this repo's dev server was already running).
//   node scripts/verify/_audio_flight_check.mjs

import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import XLSX from 'xlsx';

const APP = process.env.APP_URL ?? 'http://localhost:3000';
const WORKBOOK = process.env.WORKBOOK ?? path.resolve('public/data/aerodrome-data-template.xlsx');

const results = [];
function check(label, ok, detail = '') {
  results.push({ label, ok, detail });
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? ` — ${detail}` : ''}`);
}
const log = (m) => console.log(`\n== ${m} ==`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function settle(page, { expectStart = true, timeout = 240000 } = {}) {
  const started = Date.now();
  if (expectStart) {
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

async function selectProject(page, flightId) {
  await clickHook(page, '[data-rail-item="dashboard"]');
  await settle(page);
  await sleep(1500);
  await clickHook(page, `[data-tower-project="${flightId}"]`);
  await settle(page);
}

/**
 * Listens, from document-start via addInitScript, for the `aircraft-audio` events the
 * controller dispatches on window — one per clip start and one per scheduled stop (see the
 * `emit` helper in lib/audio/aircraftAudio.ts). A 'pause' carries the time the fade actually
 * reaches silence, which is what "still audible" means for a crossfade.
 */
async function installAudioProbe(page) {
  await page.addInitScript(() => {
    window.__audioLog = [];
    window.addEventListener('aircraft-audio', (event) => {
      const { clip, event: kind, at, attack } = event.detail;
      window.__audioLog.push({ t: at, clip, event: kind, attack });
    });
  });
}

/** The fade length the controller uses; silent-state samples wait it out before judging. */
const FADE_MS = 800;

/** Every clip currently audible (started and not yet reached silence), by filename. */
function audibleClipsAt(log, t) {
  const state = new Map();
  // A 'pause' is logged when it is SCHEDULED, stamped with the future time it lands — so the
  // log is not in time order and must be sorted before it is walked.
  for (const entry of [...log].sort((a, b) => a.t - b.t)) {
    if (entry.t > t) break;
    state.set(entry.clip, entry.event === 'play');
  }
  return new Set([...state.entries()].filter(([, playing]) => playing).map(([clip]) => clip));
}

const EXPECTED_CLIP = {
  taxiing: 'airplane-fly-by-01a.wav',
  holding: 'airplane-fly-by-02.wav',
  airborne: 'airplane-fly-over-02a.wav',
  onward: 'airplane-fly-over-03.wav',
  landing: 'airplane-landing-01.wav',
  finalApproach: 'airplane-landing-01.wav',
};
const SILENT_STATES = new Set(['parked', 'arrived', 'boarding', 'atDestination', 'delivered']);

async function main() {
  log('Setup — workbook and project pick (mirrors scripts/verify/e2e.mjs)');
  const book = XLSX.read(readFileSync(WORKBOOK), { type: 'buffer', raw: true });
  const sheet = (name) => XLSX.utils.sheet_to_json(book.Sheets[name], { defval: null });
  const alive = (rows) => rows.filter((row) => !row.deletedAt);
  const projects = alive(sheet('projects'));
  check('workbook readable', projects.length > 0, `${projects.length} projects`);

  const browser = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await installAudioProbe(page);
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  try {
    log('Opening the experience');
    await page.goto(APP, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await settle(page);

    if ((await readHook(page, '[data-data-status]', 'data-data-status')) === 'empty') {
      log('Importing the workbook');
      await clickHook(page, '[data-import-card]');
      const fileInput = await page.waitForSelector('[data-import-input]', { state: 'attached', timeout: 60000 });
      await fileInput.setInputFiles(WORKBOOK);
      await page.waitForSelector('[data-import-result="ok"]', { timeout: 120000 }).catch(() => null);
      await clickHook(page, '[aria-label="Close data panel"]');
      await settle(page);
    }

    log('Finding a ready, unfinished-but-completable project');
    await clickHook(page, '[data-rail-item="dashboard"]');
    await settle(page);
    await sleep(2500);
    const queue = await page.$$eval('[data-tower-project]', (nodes) =>
      nodes.map((node) => ({ id: node.getAttribute('data-tower-project'), level: node.getAttribute('data-tower-readiness') })),
    );
    const byId = new Map(projects.map((row) => [String(row.id), row]));
    const enumIs = (value, member) => String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '') === member.toLowerCase();
    const readyRow = queue.find((row) => row.level === 'ready' && byId.has(row.id) && !enumIs(byId.get(row.id).status, 'Delivered'));
    check('a ready project exists', Boolean(readyRow), JSON.stringify(queue.slice(0, 6)));
    if (!readyRow) throw new Error('no ready project — cannot drive a delivery run');
    const readyProject = byId.get(readyRow.id);

    await selectProject(page, readyProject.id);
    await clickHook(page, '[data-panel-tab="overview"]');
    await sleep(1200);

    if (readyProject.completionPct < 100) {
      log('Completing the project to 100% so the delivery run can fly the whole route');
      await page.evaluate((id) => {
        const input = document.querySelector(`[data-progress-input="${id}"]`);
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(input, '100');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }, readyProject.id);
      await sleep(600);
      await clickHook(page, '[data-set-progress]');
      await sleep(7000);
    }

    log('Test flight, then Take off');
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

    log('Flying the whole route — polling movement state and the audio log together');
    const timeline = []; // { t, state }
    const deadline = Date.now() + 420000;
    let lastState = null;
    while (Date.now() < deadline) {
      const state = await readHook(page, '[data-departure-state]', 'data-departure-state');
      if (state && state !== lastState) {
        timeline.push({ t: await page.evaluate(() => performance.now()), state });
        lastState = state;
        console.log(`       state -> ${state}`);
      }
      if (state === 'atDestination' || state === 'delivered') break;
      await sleep(300);
    }
    const seen = new Set(timeline.map((e) => e.state));
    console.log('       states seen:', [...seen].join(' -> '));

    check('the aircraft taxis', seen.has('taxiing'));
    check('the aircraft gets airborne', seen.has('airborne'));
    check('the journey ends at the destination', seen.has('atDestination') || seen.has('delivered'));

    const audioLog = await page.evaluate(() => window.__audioLog);
    console.log(`       audio events captured: ${audioLog.length}`);

    log('Cross-checking movement state against the audio actually playing');
    // A state with a clip is sampled ~250ms in. Its clip starts on the edge itself, but the
    // DOM attribute is visible a paint before the audio effect runs, and on a ~1 fps renderer
    // a one-frame state can be superseded in between — so this sample is NOT clamped to the
    // next edge: the clip stays audible for the whole FADE_MS crossfade past it anyway. A
    // SILENT state is sampled only after the previous clip's fade-out has had time to reach
    // silence — the crossfade tail is the design, not a leak — and always before the NEXT
    // state begins, or the next clip would be mistaken for a leak.
    for (let i = 0; i < timeline.length; i += 1) {
      const { state, t } = timeline[i];
      const nextT = timeline[i + 1]?.t ?? t + 5000;
      const silent = SILENT_STATES.has(state);
      const sampleT = silent ? Math.min(t + FADE_MS + 400, nextT - 50) : t + 250;
      const audible = audibleClipsAt(audioLog, sampleT);

      if (silent) {
        // 'takeoff' one-shot may still be legitimately decaying just after the edge into
        // 'airborne'/'onward' — but those are never in SILENT_STATES, so nothing here should
        // ever show the takeoff clip either.
        check(`'${state}' plays no movement sound`, audible.size === 0, `audible=${[...audible]}`);
        continue;
      }

      const expected = EXPECTED_CLIP[state];
      if (!expected) continue; // no clip mapping to check for this state
      check(`'${state}' plays ${expected}`, audible.has(expected), `audible=${[...audible]}`);
    }

    // The takeoff one-shot: must fire on every ground -> air edge actually observed.
    const groundStates = new Set(['parked', 'taxiing', 'holding', 'arrived', 'boarding']);
    const airStates = new Set(['airborne', 'onward']);
    let takeoffEdges = 0;
    for (let i = 1; i < timeline.length; i += 1) {
      if (groundStates.has(timeline[i - 1].state) && airStates.has(timeline[i].state)) {
        takeoffEdges += 1;
        // The real edge lies somewhere between the poll that last saw the ground state and
        // the poll that first saw the air state — and that second timestamp is taken a
        // round-trip after the read, on a renderer running at ~1 fps, so it can lag the
        // edge by seconds. Bracket the edge rather than guessing a radius around it.
        const firedNear = audioLog.some(
          (e) =>
            e.clip === 'airplane-take-off-01.wav' &&
            e.event === 'play' &&
            e.t >= timeline[i - 1].t - 500 &&
            e.t <= timeline[i].t + 1000,
        );
        check(`takeoff clip fires on ${timeline[i - 1].state} -> ${timeline[i].state}`, firedNear);
      }
    }
    check('at least one takeoff edge was observed', takeoffEdges > 0, `edges=${takeoffEdges}`);

    // The flight STARTING: the first taxi clip must come up from idle — a multi-second
    // spool from a low level — not a sub-second fade like a handoff. Level only: the
    // ground bed holds one pitch from stand to rotation.
    const firstTaxi = [...audioLog].sort((a, b) => a.t - b.t).find((e) => e.clip === 'airplane-fly-by-01a.wav' && e.event === 'play');
    const spool = firstTaxi?.attack;
    check(
      'the flight starts with an engine spool-up, not a switch',
      Boolean(spool && spool.seconds >= 4 && spool.fromLevel !== undefined && spool.fromLevel < 0.3 && spool.fromRate === undefined),
      spool ? `${spool.seconds}s from ${spool.fromLevel ?? 0} level, pitch held` : 'no taxi start seen',
    );

    log('No-gap check — adjacent flight states with a clip each must overlap, not click');
    // WHICH pairs are a genuine handoff is a semantic question, answered from `timeline` +
    // EXPECTED_CLIP: adjacent states that both map to a real, different clip. A pair like
    // 'landing' -> 'arrived' is correctly excluded — 'arrived' has no clip (the aircraft is
    // stopped), so there is no handoff to check; that silence is the SILENT_STATES check's
    // job, above, not this one's.
    //
    // HOW MUCH they overlap is a timing question, and the [data-departure-state] poll used
    // to build `timeline` is too coarse to answer it (300ms between reads, plus the
    // page.evaluate round trip, stacked against a 450ms fade can make an already-complete
    // fade look like a gap). The audioLog's own play/pause/ended timestamps are recorded at
    // the moment they actually happened in the browser, so THOSE are what this check
    // measures the overlap against.
    const genuineHandoffs = new Set();
    for (let i = 0; i < timeline.length - 1; i += 1) {
      const fromClip = EXPECTED_CLIP[timeline[i].state];
      const toClip = EXPECTED_CLIP[timeline[i + 1].state];
      if (fromClip && toClip && fromClip !== toClip) genuineHandoffs.add(`${fromClip}::${toClip}`);
    }

    // 'takeoff' is a one-shot OVERLAY on top of whichever loop is playing, not a link in the
    // chain — left in, its session lands between the taxi and flyover loops in time order
    // and hides that handoff from the pairing below.
    const sessions = []; // { clip, play, pause }
    const open = new Map(); // clip -> play time of its currently-open session
    for (const entry of [...audioLog].sort((a, b) => a.t - b.t)) {
      if (entry.clip === 'airplane-take-off-01.wav') continue;
      if (entry.event === 'play') {
        open.set(entry.clip, entry.t);
      } else if (open.has(entry.clip)) {
        sessions.push({ clip: entry.clip, play: open.get(entry.clip), pause: entry.t });
        open.delete(entry.clip);
      }
    }
    sessions.sort((a, b) => a.play - b.play);

    let handoffsChecked = 0;
    let gaps = 0;
    for (let i = 0; i < sessions.length - 1; i += 1) {
      const current = sessions[i];
      const next = sessions[i + 1];
      if (!genuineHandoffs.has(`${current.clip}::${next.clip}`)) continue; // not a handoff this check owns
      handoffsChecked += 1;
      const overlapMs = current.pause - next.play;
      const ok = overlapMs >= 0;
      if (!ok) gaps += 1;
      check(
        `${current.clip} -> ${next.clip} overlaps, no silent gap`,
        ok,
        overlapMs >= 0 ? `overlap=${overlapMs.toFixed(0)}ms` : `gap=${(-overlapMs).toFixed(0)}ms`,
      );
    }
    check('at least one loop-to-loop handoff was observed', handoffsChecked > 0, `count=${handoffsChecked}`);
    check('zero silent gaps between loop clips', gaps === 0, `gaps=${gaps}`);

    check('no unexpected console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
  } finally {
    await browser.close();
  }

  console.log('\n== Summary ==');
  const failed = results.filter((r) => !r.ok);
  console.log(`${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) {
    console.log('FAILED:');
    for (const f of failed) console.log(`  - ${f.label}${f.detail ? ` (${f.detail})` : ''}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
