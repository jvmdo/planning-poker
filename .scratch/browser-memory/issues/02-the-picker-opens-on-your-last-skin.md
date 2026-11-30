# 02: The picker opens on your last Skin

**What to build:** split the Identity's `ghost` ([identity.ts](../../../src/client/lib/identity.ts)) in two, so venting your Ghost no longer forgets how you dressed it.
- **Whether your Ghost comes back by itself:** what `ghost` means today for the comeback ([ghost-comeback.ts](../../../src/client/ghost-comeback.ts)). Bringing out a Ghost or dressing it sets it; venting clears it. The comeback behaves exactly as today.
- **Your last Skin:** the Skin you last brought out or dressed your Ghost in. Venting keeps it. It's the same in every Room.
- The picker ([ghost-picker.tsx](../../../src/client/ghost-picker.tsx)) opens on your last Skin, after a reload or in another Room. A browser with no last Skin still gets a random one, so one click brings out a Ghost (ghosts spec, story 7).
- An Identity stored before this change has a Skin in `ghost` and no last Skin: that Skin is the last Skin too. A stored `ghost` of null leaves no last Skin.
- Both stay in the Identity: they describe this browser's Ghost.

**Blocked by:** none

**Status:** closed

- [x] Bring out a Ghost in a Skin, vent it, reload: no Ghost comes out, and the picker opens on that Skin.
- [x] Vent in one Room, open another as an Observer: no Ghost comes out, the picker opens on that Skin.
- [x] Not vented, reload: the Ghost comes back by itself in its Skin, as today.
- [x] Re-dressing the Ghost updates the last Skin.
- [x] A fresh browser: the picker opens on a random Skin.
- [x] An Identity stored before this change loads with its Skin kept, in `identity.test.ts`.
- [x] `ghost-comeback.test.ts` and `identity.test.ts` pass, with tests for the split.
- [x] Checked in a browser.
