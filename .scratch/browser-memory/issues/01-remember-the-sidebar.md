# 01: Remember the sidebar

**What to build:** the sidebar remembers whether you collapsed or expanded it, for the whole browser.
- Clicking the collapse or expand button saves the choice in localStorage under its own key (not in the Identity).
- On load, a saved choice wins. With none saved, the sidebar starts as today: collapsed below `COLLAPSE_BELOW_PX` (1280 px) in [sidebar.tsx](../../../src/client/sidebar.tsx).
- Resizing the window never saves anything: only a click does.
- The same choice in every Room, and after leaving and rejoining.
- Storage refused or unreadable: it behaves as today, without an error.

Out of scope: separate choices for narrow and wide windows; syncing a click to other open tabs at once.

**Blocked by:** none

**Status:** ready-for-agent

- [ ] Collapse, reload: still collapsed, at any width.
- [ ] Expand in a window under 1280 px, reload: still expanded.
- [ ] A browser that never clicked: collapsed under 1280 px, expanded above, as before.
- [ ] Another Room in the same browser opens with the same choice.
- [ ] Storage blocked: works as before, no error in the console.
- [ ] Checked in a browser at phone and desktop widths.
