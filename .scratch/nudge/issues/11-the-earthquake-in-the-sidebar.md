# 11: The earthquake in the sidebar

**What to build:** when a Nudge lands, the Holdout's small Card in the sidebar rumbles along with their seat Card on the Table.
- Same length and level as the seat's rumble, swinging 3 px at the first level up to 6 px, so even one Nudge shows on so small a Card.
- In the expanded sidebar ([participant-list.tsx](../../../src/client/participant-list.tsx)) and the collapsed one (`CollapsedVoters` in [sidebar.tsx](../../../src/client/sidebar.tsx)).
- Everyone but the Holdout sees it.
- No cracks. They stay on the Table.
- With reduced motion, the red ring (`nudge-highlight`) instead, as on the seat.
- It restarts at the new level when a burst grows, and stops when the Holdout's Vote lands or the Round is Revealed, as the seat's does.
- The sidebar stays display-only: nothing to click to Nudge, and no ready-state pulse.

In [earthquake.ts](../../../src/client/lib/earthquake.ts) the rumble and the reduced-motion ring are already separate from the cracks, so expose a rumble-only entry point (with a scale) rather than duplicating it. `room-table.tsx` drives the seat's earthquake from the playing Nudge; the sidebar needs the same playing Nudge.

See the spec in this folder: user story 35 and the client's **Earthquake in the sidebar** bullet.

**Blocked by:** none

**Status:** closed

- [x] The small Card rumbles with the seat, visible from a single Nudge, in the expanded and the collapsed sidebar.
- [x] Not on the Holdout's own screen. No cracks.
- [x] The red ring under reduced motion.
- [x] Restarts with a growing burst. Stops when the Holdout votes or the Round is Revealed.
- [x] Checked in a browser with the Nudging bots, with the sidebar open and collapsed, with and without reduced motion.

## Comments

- Accepted after review: toggling the sidebar (expanded or collapsed) mid-rumble swaps in a new small Card, which stays still until the next Nudge.
- The seat's earthquake and the small Card's rumble start, restart and stop through one hook, `usePlayingNudgeEffect` in `src/client/use-playing-nudge-effect.ts`.

The human found no reaction in the sidebar: scaled to half the seat's swing, a single Nudge moved the small Card about 1 px for half a second. It now swings 3 px at the first level up to 6 px at the top one (measured 2.6–3.4 px for one Nudge).
Seen and signed off by the human.
