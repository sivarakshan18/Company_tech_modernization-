// Shared capture settings — the reference screenshot and every clone-iteration
// screenshot MUST use the exact same viewport/DPR/wait strategy, or the QC agent's
// visual diff is comparing apples to oranges. Import this from both capture and
// screenshot scripts rather than hardcoding the numbers twice.
export const VIEWPORT = { width: 1440, height: 900 };
export const DEVICE_SCALE_FACTOR = 1;
export const NAV_TIMEOUT_MS = 45000;
export const SETTLE_DELAY_MS = 1200; // let late-loading images/fonts/animations settle
