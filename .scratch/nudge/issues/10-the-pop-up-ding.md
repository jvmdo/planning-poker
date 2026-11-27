# 10: The pop-up ding

**What to build:** a short, quiet, synthesised "boing-ding" that plays for everyone who can Nudge, at the moment someone becomes a Holdout they can Nudge. It's the cue to Nudge within a second.
- **Plays when:** someone becomes a connected Holdout who isn't you. That includes the Holdout changing hands within a Round, and an away Holdout coming back.
- **Doesn't play:** on the first snapshot after joining or reloading a Room that already has a Holdout; for an away Holdout; for the Holdout themselves.
- **Sound:** Web Audio, no sound file, like the alarm in [nudge-sound.ts](../../../src/client/lib/nudge-sound.ts). Quiet. If the browser refuses audio, it fails silently. There's no mute setting (out of scope).

See the spec in this folder: user story 32, the client's **Pop-up ding** bullet, and the **When the ding plays** testing decision.

**Prototype:** branch `prototype/nudge-button`, commit `781330d`, variant B2 (`&sound=0` turns it off there). Use its "boing-ding" as the starting point for the sound, and rewrite it properly.

**Blocked by:** 08

**Status:** ready-for-agent

- [ ] When the ding plays, as a pure function of the previous and the next snapshot and your ID, with unit tests for every case above.
- [ ] The ding is synthesised, quiet, and fails silently.
- [ ] Checked in a browser with bots: the ding when the last bot is left, when the Holdout changes hands, when an away Holdout comes back; none on reload; none for the Holdout.
- [ ] Heard by the human on their desktop browser.
