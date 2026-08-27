'use client';

import { useSyncExternalStore } from 'react';

/**
 * True fullscreen for the experience — the browser's own chrome gone and the airport filling
 * the display.
 *
 * WHY useSyncExternalStore AND NOT useState + an effect. Fullscreen is an external mutating
 * source: the user can leave it with Escape or F11, which fires `fullscreenchange` with no
 * React involvement at all, and `useEffect(() => setState(...))` is exactly the cascading
 * render the React Compiler lint rejects here. Two details in this file are load-bearing for
 * that same reason, and both are the traps CameraCluster's clock already documents:
 *
 *   * getSnapshot must be stable WITHIN a render — it reads one boolean off the document, so
 *     it is; anything derived would loop.
 *   * getServerSnapshot must exist. Every HUD component's first render happens on the server
 *     (only SceneCanvas is ssr:false), and `document` does not. It reports "not fullscreen",
 *     which is also what the hydration render sees, so the markup agrees and the real value
 *     arrives on the first change.
 *
 * There is no `typeof window` guard anywhere here: in EITHER polarity that emits different
 * markup on the server and the client, and React blames the parent whose child list differs
 * rather than the component that did it.
 */

/** Vendor-prefixed shapes, for the WebKit builds that still ship the old names. */
interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void>;
}
interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void>;
}

function fullscreenElement(): Element | null {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function subscribe(onChange: () => void): () => void {
  document.addEventListener('fullscreenchange', onChange);
  document.addEventListener('webkitfullscreenchange', onChange);
  return () => {
    document.removeEventListener('fullscreenchange', onChange);
    document.removeEventListener('webkitfullscreenchange', onChange);
  };
}

function snapshot(): boolean {
  return fullscreenElement() !== null;
}

function serverSnapshot(): boolean {
  return false;
}

/** Whether the document is currently displayed fullscreen. Re-renders on every change. */
export function useIsFullscreen(): boolean {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

/**
 * Whether this browser will grant fullscreen at all.
 *
 * Read through the same store rather than at module scope, so it is never evaluated during
 * the server render. A browser that refuses (an iframe without `allow="fullscreen"`, an
 * older iOS Safari) gets no button rather than a button that does nothing.
 */
export function useFullscreenSupported(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.fullscreenEnabled === true || typeof document.documentElement.requestFullscreen === 'function',
    () => false,
  );
}

/**
 * Enter or leave fullscreen.
 *
 * The target is the DOCUMENT ELEMENT, not the canvas: the HUD is a stack of absolutely
 * positioned DOM siblings ABOVE the canvas, and fullscreening the canvas alone would take
 * every panel, the rail and the toolbar off the screen with it. Fullscreening <html> keeps
 * the whole composition — layout, controls and all — and simply removes the browser around
 * it, which is what makes the scene grow rather than the interface change.
 *
 * The promise is deliberately swallowed. A rejection means the gesture was not trusted or
 * the browser refused; the state is read back off the document either way, so there is
 * nothing to roll back and nothing useful to tell the user.
 */
export async function toggleFullscreen(): Promise<void> {
  try {
    if (fullscreenElement()) {
      const doc = document as FullscreenDocument;
      await (doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.());
      return;
    }
    const root = document.documentElement as FullscreenElement;
    await (root.requestFullscreen?.({ navigationUI: 'hide' }) ?? root.webkitRequestFullscreen?.());
  } catch {
    /* refused — the document is still the source of truth, so there is nothing to undo */
  }
}
