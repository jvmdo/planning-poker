# 12: The quake sound

**What to build:** a sound for the earthquake at the Holdout's seat (tickets 03 and 11): an earthquake rumble plus paper tearing, heard by everyone but the Holdout (Voters and Observers), who keeps the alarm (ticket 07). Until now, only the Holdout heard anything when Nudged. Where the alarm is meant to be a bit annoying, this one is the sender's reward: it should be **satisfying, not annoying**, a crunchy, chunky payoff you want to hear again, never shrill, harsh or nagging.
- **Rumble:** as long as the seat's shake (`shakeOf(level).ms`, 0.5 s at level 1 up to 1.5 s at level 5).
- **Tear:** one rip per crack (3 to 6, more at higher levels), landing as the cracks spread (450 ms), each eased like the crack's line: fast, then slowing.
- **Tail:** dies away over the 700 ms the cracks take to fade, so the sound ends with the visual.
- **Volume:** quieter than the alarm, since every watcher's browser plays it at once, often in the same room: about 0.15 at level 1 up to about 0.45 at level 5.
- **Once per Nudge, whatever is on the page:** played from the Nudge handler in [use-nudges.ts](../../../src/client/use-nudges.ts), not from each place that rumbles, so the seat and the sidebar's small Card never play it twice, and it still plays when the seat is off screen.
- **Bursts:** each Nudge's sound plays on top of the ones still playing (layered), at the burst's level, so you hear every Nudge arrive and a burst piles up. All of them go through one limiter, so a pile-up stays loud without clipping. Unlike the earthquake, which restarts at the burst's level.
- It fades out in about 80 ms when the Holdout's Vote lands or the Round is Revealed, as the earthquake stops.
- Reduced motion doesn't change it: it still plays while the seat is only ringed in red.
- Synthesised with the Web Audio API like the alarm and the ding, with no sound file, and silent without an error if the browser won't play audio.

Out of scope: a mute or sound-off setting. If watchers find it annoying in real use, that's its own ticket.

**Prototype:** branch `prototype/nudge-quake-sound` (never merged). On any Room's URL in a dev build, `?variant=` picks the sound and `?stack=` how Nudges add up. A bar at the top switches both (← → for the sound, ↑ ↓ for the stacking) and plays the earthquake with its sound at a level, or a burst, without anyone Nudging. The rounds:
1. A Deep quake (sub-bass rumble, slow cardboard rips), B Rocky quake (gravel crunch, quick paper tears), C Cartoon quake (boomy thud with a wobble, snappy "zzzip" tears), D Close-up (muffled near rumble, crisp sheet-paper rips panned toward the seat); each with restart, layer and stretch.

The verdict: **B, layered.** As in the prototype's `RECIPES.B` (commit `b103556`):
- **Impact:** a low-passed noise thud (220 Hz) with a sine dropping from 70 to 40 Hz.
- **Rumble:** brown noise low-passed at 180 Hz, up to 330 Hz at the top level.
- **Gravel:** short grains of band-passed noise (700–2500 Hz) scattered through the shake, 25 a second at level 1 up to 65 at the top.
- **Rips:** quick, crisp paper tears, about 0.2 s, a band sliding from 1.6 to 3.2 kHz, fibres snapping every 4–9 ms and further apart as the tear slows, nothing much past 7 kHz.
- B is trimmed ×1.7 to sit as loud as the other variants did; the volume bullet above is before that trim.

**Blocked by:** none

**Status:** closed

- [x] A variant and a stacking mode picked with the prototype; this ticket updated with the verdict and set to `ready-for-agent`.
- [x] Everyone but the Holdout hears it, once per Nudge, timed to the earthquake's rumble, cracks and fade.
- [x] Each Nudge layers its own sound on the ones still playing, through one limiter.
- [x] Fades out when the Holdout's Vote lands or the Round is Revealed.
- [x] A refused or suspended audio context fails silently.
- [x] The spec's client section gets a **Quake sound** bullet.
- [x] Checked in a browser with the Nudging bots, with and without reduced motion, the seat on and off screen.
- [x] Heard on the human's desktop browser with the Nudging bots.
- [x] Signed off by the human.

## Comments

- The sound is in `src/client/lib/quake-sound.ts`, played from the Nudge handler in `use-nudges.ts` for every Nudge not at you, through the alarm's AudioContext (`whenAllowed` in `nudge-sound.ts`), so a refused or suspended context stays silent the way the alarm does. Its timings are `quakeBeats` in `nudge-burst.ts`, with unit tests, next to the cracks' numbers (`CRACK_SPREAD_MS`, `CRACK_FADE_MS`, `cracksOf`, `earthquakeMsOf`), which `earthquake.ts` now reads from there too.
- The prototype's ×1.7 trim for B is folded into the volume: 0.26 at level 1 up to 0.77 at the top. The human then halved it twice: 0.065 up to 0.1925.
- In a browser on the built app, with 5 bot Observers Nudging a bot Holdout 250 ms apart: an Observer's page and a Voter who had voted each started 5 quakes, layered, through one limiter, and no page errors. When the Holdout voted, all 5 faded. The Holdout's own page played the alarm and no quake. The same with reduced motion at phone width (390 px).
- The seat being off screen wasn't set up in the browser: the sound is played from the Nudge event, with no look-up on the page, so where the seat is can't stop it.
- **For a human:** listen with `npx tsx scripts/nudgers.ts <room>` and a bot Holdout (`scripts/scenarios.ts <room> --holdout`), watching as an Observer: at level 1, at a full 1→5 burst, and on a phone, where the rumble's low end may vanish. Click the page once first: browsers only play sound after a click or key press.
