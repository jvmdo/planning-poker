# 09: The N key

**What to build:** pressing **N** anywhere on the page Nudges the Holdout, exactly when the seat's tag (ticket 08) would let you.
- It's ignored while typing in a field (input, textarea, contenteditable) and when Ctrl, Cmd or Alt is held.
- During your cooldown it shakes the tag, with the same "can't yet" shake the Reactions/Throws menu uses when its burst is used up (`shake` in `src/client/lib/fun-animations.ts`), and sends nothing.
- With no one to Nudge, it does nothing.

See the spec in this folder: user stories 30 and 31, and the client's **N key** bullet.

**Prototype:** branch `prototype/nudge-button`, commit `781330d`, variant B2 (`&key=0` turns the key off there). It doesn't shake the tag during the cooldown.

**Blocked by:** 08

**Status:** closed

- [x] N Nudges the Holdout when the tag says you can.
- [x] Ignored in text fields and with Ctrl, Cmd or Alt.
- [x] During your cooldown, N shakes the tag and sends nothing. With reduced motion, it does whatever the menu's shake does then.
- [x] Does nothing with no one to Nudge, or when you're the Holdout.
- [x] Checked in a browser with bots leaving a Holdout, including typing an "n" in the name field on the join screen and in any dialog with a text field.

## Comments

- Accepted after review: N still Nudges while a dialog with no text field is open (the Deck dialog's list of Cards, say). Only text fields, and text that's really editable, take the "n" as a letter.
- Accepted after review: holding N down sends one Nudge, since the key's repeats are ignored.
- A key press something on the page has already handled (`defaultPrevented`) is ignored, as the Ghost's arrow keys are.
