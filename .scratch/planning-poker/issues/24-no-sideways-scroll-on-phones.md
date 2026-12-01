# 24: No sideways scroll on phones

**What's wrong:** at phone widths of 360 and 390 px, the Room page is 414–419 px wide, so it scrolls sideways. This was found while checking the Nudge button prototype (`.scratch/nudge/`), and it happens with or without the prototype, so it isn't caused by the Nudge.

Not investigated yet: which element is too wide (the status bar's row of buttons is a likely suspect).

**Blocked by:** none

**Status:** needs-triage

- [ ] Find what makes the page wider than the screen at 360 and 390 px.
- [ ] Fix it so the page doesn't scroll sideways at those widths.
- [ ] Checked in a browser (`browser-check`) at 360 and 390 px, as a Voter and an Observer, with the sidebar open and collapsed.

## Comments

- Found while checking the Nudge's tag at the seat (`.scratch/nudge/` tickets 08 and 11): the Throw menu is centred on its seat, so on a right-side seat at 360 px it runs to x = 407 px, off the screen. Likely part of this same sideways-scroll problem. It isn't caused by the Nudge tag.
