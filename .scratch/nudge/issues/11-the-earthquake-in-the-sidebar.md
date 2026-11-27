# 11: The earthquake in the sidebar

**What to build:** when a Nudge lands, the Holdout's small Card in the sidebar rumbles along with their seat Card on the Table.
- Same length and level as the seat's rumble, with the amplitude scaled down to the small Card.
- In the expanded sidebar ([participant-list.tsx](../../../src/client/participant-list.tsx)) and the collapsed one (`CollapsedVoters` in [sidebar.tsx](../../../src/client/sidebar.tsx)).
- Everyone but the Holdout sees it.
- No cracks. They stay on the Table.
- With reduced motion, the red ring (`nudge-highlight`) instead, as on the seat.
- It restarts at the new level when a burst grows, and stops when the Holdout's Vote lands or the Round is Revealed, as the seat's does.
- The sidebar stays display-only: nothing to click to Nudge, and no ready-state pulse.

In [earthquake.ts](../../../src/client/lib/earthquake.ts) the rumble and the reduced-motion ring are already separate from the cracks, so expose a rumble-only entry point (with a scale) rather than duplicating it. `room-table.tsx` drives the seat's earthquake from the playing Nudge; the sidebar needs the same playing Nudge.

See the spec in this folder: user story 35 and the client's **Earthquake in the sidebar** bullet.

**Blocked by:** none

**Status:** ready-for-agent

- [ ] The small Card rumbles with the seat, scaled down, in the expanded and the collapsed sidebar.
- [ ] Not on the Holdout's own screen. No cracks.
- [ ] The red ring under reduced motion.
- [ ] Restarts with a growing burst. Stops when the Holdout votes or the Round is Revealed.
- [ ] Checked in a browser with the Nudging bots, with the sidebar open and collapsed, with and without reduced motion.
