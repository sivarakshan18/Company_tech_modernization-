---
name: website-cloner
description: Clone a website's visual design from a URL — screenshots the reference site, downloads its real images/fonts/CSS, builds a static HTML/CSS clone grounded in that real markup, then iteratively refines it against a strict QC subagent's visual comparison until it reaches a target similarity (default 95%) or a max-iteration cap. Use when asked to clone, replicate, or recreate the look of a website given its URL.
---

Visual cloning only — this produces a static HTML/CSS page that *looks like* the reference, not a functional/interactive rebuild, and it never publishes or deploys anything under the original site's identity. Don't use it to impersonate the source site; it's for design reference, migration prep, or education on sites the user has the right to clone.

## 0. Parse input and set up

`args` is `<url> [threshold=NN] [max-iterations=N]`. Defaults: `threshold=95`, `max-iterations=5`. Reject if no URL is given — ask the user for one rather than guessing.

Output directory: `./cloned-sites/<hostname>-<short-random-suffix>/` under the current working directory (create it fresh; don't reuse a prior run's directory across different URLs).

One-time script setup, only if `scripts/node_modules` doesn't already exist:
```
cd <this-skill-dir>/scripts
npm install
npx playwright install chromium
```
(`<this-skill-dir>` is wherever this SKILL.md lives — resolve it relative to this file, not a hardcoded path.) This mirrors the project's existing Playwright-in-a-sandboxed-environment workaround (CLAUDE.md's gotcha on browser-verifying): a real installed `playwright` devDependency avoids the ESM-resolution problems that plague `npx`-cached Playwright.

## 1. Capture the reference

```
node <skill-dir>/scripts/capture-reference.mjs <url> <output-dir>
```

This writes `reference.png` (full-page screenshot), `reference.html` (live, post-JS-render DOM), every image/font/stylesheet the page actually uses under `assets/`, and `manifest.json` mapping each original asset URL to its downloaded local path. Read `manifest.json` and skim `reference.html` before building anything — they're the ground truth for phase 2, not the screenshot alone.

## 2. Build the clone (iteration 1)

Write the clone to `<output-dir>/clone/index.html` (plus any separate `.css` files you pull out). Primary strategy: **adapt the real captured markup/CSS**, don't freehand-reconstruct from the screenshot — `reference.html` and the downloaded stylesheets in `assets/` are far higher-fidelity ground truth than eyeballing a picture:

- Start from `reference.html`'s structure and the real CSS rules from the downloaded stylesheets.
- Rewrite every asset URL (`src`, `srcset`, `href` on stylesheets/icons, CSS `url(...)`) to the local path from `manifest.json`. Never substitute a placeholder or AI-generated image for something that has a real downloaded asset — that's the one hard rule of this skill.
- Strip non-visual cruft that can't render standalone and isn't relevant to a visual clone: analytics/tracking scripts, `<script>` tags for a JS framework's hydration runtime (the captured HTML is already the *rendered* DOM, so the visual result doesn't need the framework to re-run), cookie-consent SDKs, service workers.
- Keep any inline `<style>`/`<link>` CSS that IS visual and locally resolvable.
- If a section of the reference truly can't be captured from static markup (e.g. a canvas-drawn element, a video background), approximate it with plain CSS/HTML that reads the same at a glance — note this as a known gap for the QC step rather than silently faking it as pixel-identical.

## 3. Serve and screenshot the clone

```
cd <output-dir>/clone && python3 -m http.server <port> &
node <skill-dir>/scripts/screenshot.mjs http://localhost:<port> <output-dir>/iteration-1/clone.png
```
Kill the `http.server` background job once the screenshot is written. Check `screenshot.mjs`'s stderr for page errors before trusting the result — a broken clone (blank page, JS error) will still "screenshot" successfully and must not be scored as if it rendered.

## 4. QC review — spawn a fresh, strict subagent every iteration

Use the `Agent` tool (a fresh `general-purpose` agent, not a fork — it must have **no knowledge of how the clone was built**, so it isn't primed to rubber-stamp its own reasoning). Give it both image paths and this exact rubric:

```
You are a strict visual QC reviewer comparing two screenshots of the same webpage:
REFERENCE (the ground truth): <output-dir>/reference.png
CLONE (a reproduction attempt): <output-dir>/iteration-N/clone.png

Read both images. Grade the clone against the reference on:
1. Layout & structure — element positions, alignment, grid/column structure
2. Color accuracy — backgrounds, text colors, accent/brand colors, gradients
3. Typography — font family/weight/size approximation, line-height, letter-spacing
4. Imagery & icons — right image in the right place, correct crop/aspect ratio
5. Content fidelity — real text present and matching, no lorem-ipsum/placeholder
   text where the reference has real content
6. Spacing & whitespace rhythm between sections/elements
7. Overall composition at a glance

Be strict: do not round up, do not give credit for "close enough" on anything
you can point to a specific pixel region for. Actively hunt for mismatches
rather than assuming similarity. A clone that merely captures the general vibe
but gets colors, spacing, or layout wrong is NOT a 95+.

Report, in this exact structure:
- OVERALL_SIMILARITY: <integer 0-100>
- DIFFERENCES: a ranked list, most severe first, each tagged [CRITICAL]/[MAJOR]/[MINOR]
  with a specific location/description and what's wrong (e.g. "[MAJOR] Hero
  heading — reference uses a bold serif font, clone renders it in a thin
  sans-serif").
If there are zero differences worth noting, DIFFERENCES may be empty — say so
explicitly, don't pad the list.
```

Parse the returned `OVERALL_SIMILARITY` and `DIFFERENCES` list.

## 5. Iterate

- If `OVERALL_SIMILARITY >= threshold`: done — go to step 6.
- If the iteration count has reached `max-iterations`: stop — go to step 6 and report the shortfall honestly (don't claim success).
- Otherwise: apply the QC agent's `DIFFERENCES` as **targeted edits** to `<output-dir>/clone/` (fix what was flagged, don't rewrite wholesale — a full rewrite risks losing fixes from earlier rounds and makes it hard to tell if you're converging). Increment the iteration number, go back to step 3 with the new `iteration-N` folder.

No silent capping: if you hit `max-iterations` without reaching threshold, say so plainly in the final report rather than presenting the last attempt as if it succeeded.

## 6. Final report

Report: final `OVERALL_SIMILARITY`, how many iterations it took, the output directory path, and — if below threshold — the QC agent's final `DIFFERENCES` list as known residual gaps. Send the user the reference and final clone screenshots (`SendUserFile`, both images in one call) so they can see the comparison themselves rather than taking the percentage on faith.
