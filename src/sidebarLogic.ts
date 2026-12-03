// Collapsible sidebar preference: stored per browser, separate from persona data.
export const SIDEBAR_KEY = "discoverkeys-sidebar-collapsed";

// Below this width (the app's existing 60rem layout breakpoint) the rail
// starts compact without touching the saved desktop preference.
export const SIDEBAR_COMPACT_QUERY = "(max-width: 59.99rem)";

export function readSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === "true";
  } catch {
    return false;
  }
}

export function saveSidebarCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(SIDEBAR_KEY, String(collapsed));
  } catch {
    // Storage unavailable: the choice still applies for this session.
  }
}

/**
 * On narrow viewports the rail is compact unless the user expanded it there
 * (a temporary override that is never saved). On wide viewports the saved
 * preference applies.
 */
export function effectiveSidebarCollapsed(
  saved: boolean,
  narrow: boolean,
  narrowOverride: boolean | null,
): boolean {
  if (narrow) return narrowOverride ?? true;
  return saved;
}
