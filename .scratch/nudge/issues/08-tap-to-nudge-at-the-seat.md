# 08: Tap to Nudge at the seat

**What to build:** move the Nudge from the waiting line to the Holdout's seat on the Table, so people Nudge within a second of someone becoming the Holdout.
- **Ready:** when the Holdout rule names someone else who is connected, a tag above their seat Card reads "👉 Nudge [N]" and pops in, and the Card has a pulsing ring. Clicking the Card or the tag Nudges. While you can Nudge, hovering or clicking the Holdout's Card opens no menu.
- **Cooldown (5 s, yours alone):** the tag turns grey and reads "⏳ Nudge again in 4s", with a bar that drains. The Card works like an ordinary seat: a new hover or click opens the Throw menu. The focus your Nudge left on the Card must not open it (the prototype has that bug: the menu pops open by itself when the cooldown starts).
- **Placement:** the tag sits in the seat's layout above the Card, so bottom seats' upward menus open above it. The Card sits about 12 px higher while the tag shows, which is accepted. The tag is drawn above the seats next to it. It stays visible during the earthquake.
- **Screen readers:** the tag is `aria-hidden`. The Card's label is "Nudge Bruno" when ready, and "Nudge Bruno again in a moment, or throw something" during the cooldown. The countdown isn't read out.
- **Reduced motion:** no pop, no pulse. The tag keeps its strong colour.
- **Phones (below `sm`), and only this much, since desktop comes first:** the tag shortens to "👉 Nudge" and "⏳ 4s", and the seat gets an invisible tap area of at least 44 × 44 px covering the Card and the tag.
- **Remove** the Nudge button from the "waiting on …" line in [round-panel.tsx](../../../src/client/round-panel.tsx). The line itself stays.

The N key is ticket 09 and the ding is ticket 10. Leave room for both: the tag shows `[N]` from the start, and the "can I Nudge, and am I cooling down" state should be easy for both to read.

See the spec in this folder: user stories 4, 5, 7, 27–29, 33 and 34, the client's **Tap to Nudge at the seat** bullet, and Further Notes.

**Prototype:** branch `prototype/nudge-button`, commit `781330d` (local, never merged). Variant **B2** won: `TapToNudgeTag` in `src/client/prototype-nudge-button/variants.tsx`, plus its changes to `table-seat.tsx` and `room-table.tsx`. To see it: check out the branch, `npm run dev`, open `/<room>?variant=B2`, become an Observer and run `npx tsx scripts/scenarios.ts <room> --holdout`. It's a reference only: write it properly, don't promote the prototype's code. Screenshots from the phone-width check of B2 were saved in a session scratchpad and may be gone; the findings are in the spec's Further Notes.

**Blocked by:** none

**Status:** closed

- [x] The tag and the pulsing ring at the Holdout's seat, shown only when the Holdout rule names someone else who is connected, and gone when they vote, go away or the Round is Revealed.
- [x] A click on the Card or the tag Nudges, with no menu while you can Nudge.
- [x] During your cooldown: the grey countdown tag with a draining bar, and the Throw menu on a new hover or click only, never from leftover focus.
- [x] The Card's labels for screen readers, as above.
- [x] Reduced motion: no pop, no pulse.
- [x] Phones: short labels, the tag above neighbouring seats, a tap area of at least 44 × 44 px.
- [x] The waiting line's Nudge button is gone, and the doc comment in `round-panel.tsx` no longer mentions it.
- [x] Checked in a browser (`browser-check`) with bots leaving a Holdout: an Observer and a Voter Nudging, the cooldown, a Throw during the cooldown, reduced motion, dark mode, and phone widths of 360 and 390 px with 8 Voters.
- [x] Looked at by the human on their desktop browser.

## Comments

**For the human to look at (desktop):**
- the "👉 Nudge [N]" tag and pulsing ring on the Holdout's seat, and the grey "⏳ Nudge again in 5s" countdown after a click;
- no Throw menu right after your Nudge, the Throw menu on a fresh hover during the cooldown;
- the Card no longer grows on hover while the ring shows (so the ring stays clear of the tag and name).

**Accepted by the human:** the Nudge toast now draws above every seat (z-30), so it no longer sits under the Holdout's tag. On a phone with the Holdout in the top seat, the toast hides that tag (the tap target) and most of the ring while it shows. Accept, or move the toast.

The human found the ready ring unlike the prototype's (ours faded and grew a ring drawn round the Card, and the Card stopped growing on hover). It's now the prototype's: a ripple that spreads 12 px from the Card's edge and fades, every 1.2 s, with a solid ring under reduced motion, and the Card grows on hover again.

Signed off by the human on their desktop browser.
