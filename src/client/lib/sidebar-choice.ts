/**
 * Whether the sidebar is collapsed or expanded: one choice per browser, kept once you've clicked,
 * the same in every Room. Not part of the Identity, so it has its own key, as the theme does.
 */

/** Below this window width the sidebar starts collapsed, to leave the table room. */
const COLLAPSE_BELOW_PX = 1280;

const STORAGE_KEY = "planning-poker:sidebar";

/** Whether the sidebar starts collapsed in a window this wide: a saved choice wins over the width. */
export function startsCollapsed(windowWidth: number): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "collapsed") return true;
    if (saved === "expanded") return false;
  } catch {
    // Private windows can refuse storage; the width decides, as for a browser that never clicked.
  }
  return windowWidth < COLLAPSE_BELOW_PX;
}

/** Saves a click on the collapse or expand button. Resizing the window never calls this. */
export function rememberCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, collapsed ? "collapsed" : "expanded");
  } catch {
    // Private windows can refuse storage; the choice then lasts until reload.
  }
}
