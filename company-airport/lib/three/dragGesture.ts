// One bit of shared state between the drag gesture and the scene's click handlers.
//
// PanControls binds its pointer listeners to the canvas element directly, while
// AircraftInstances receives R3F's synthetic click on the instanced mesh. Those are two
// independent event paths over the same physical gesture, so a drag that happens to end
// with the cursor over an aircraft would otherwise both pan the view AND select the
// project — the user drags to look around and lands in step 4.
//
// This is deliberately NOT in Zustand. It is a within-gesture implementation detail with
// no UI meaning, it must be readable synchronously inside a click handler that fires in
// the same tick the flag is set, and routing it through the store would publish a state
// change (and a render) for something no component should ever display. ARCHITECTURE
// Section B's "only discrete, UI-relevant state crosses the bridge" cuts the other way
// here: this is neither discrete UI state nor per-frame scene state, it is one
// transient handshake between two event listeners.
let dragged = false;

/** Called by PanControls once a pointer movement passes the drag threshold. */
export function markDragged(): void {
  dragged = true;
}

/**
 * Returns whether the gesture that just ended was a drag, and clears the flag.
 *
 * Click handlers call this FIRST and bail when it returns true. It self-clears so a
 * genuine click immediately after a drag is never swallowed — the flag only ever
 * survives from the moment the threshold is crossed to the end of that same gesture.
 */
export function consumeDragFlag(): boolean {
  const wasDragged = dragged;
  dragged = false;
  return wasDragged;
}
