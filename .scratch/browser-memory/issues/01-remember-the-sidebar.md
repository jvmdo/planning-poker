# 01: Remember the sidebar

**What to build:** the sidebar remembers whether you collapsed or expanded it, for the whole browser.
- Clicking the collapse or expand button saves the choice in localStorage under its own key (not in the Identity).
- On load, a saved choice wins. With none saved, the sidebar starts as today: collapsed below `COLLAPSE_BELOW_PX` (1280 px) in [sidebar.tsx](../../../src/client/sidebar.tsx).
- Resizing the window never saves anything: only a click does.
- The same choice in every Room, and after leaving and rejoining.
- Storage refused or unreadable: it behaves as today, without an error.

Out of scope: separate choices for narrow and wide windows; syncing a click to other open tabs at once.

**Blocked by:** none

**Status:** closed

- [x] Collapse, reload: still collapsed, at any width.
- [x] Expand in a window under 1280 px, reload: still expanded.
- [x] A browser that never clicked: collapsed under 1280 px, expanded above, as before.
- [x] Another Room in the same browser opens with the same choice.
- [x] Storage blocked: works as before, no error in the console.
- [x] Checked in a browser at phone and desktop widths.

## Comments

- The choice lives in `src/client/lib/sidebar-choice.ts` (key `planning-poker:sidebar`, `"collapsed"` or `"expanded"`); `COLLAPSE_BELOW_PX` moved there from `sidebar.tsx`.
- Found while checking, not fixed here: the join screen is wider than a 390 px phone (475 px) and scrolls 49 px sideways to show the focused name field. The scroll is still there once the Room opens. Before this ticket the collapsed sidebar fit the screen and hid it; with an expanded sidebar remembered on a phone, a reload now opens with the sidebar's left edge cut off by 49 px.
