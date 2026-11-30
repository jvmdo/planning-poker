# 03: A Room comes back with its settings

**What to build:** a Room created again under the same Room ID comes back with the Room settings (the Deck and Auto Reveal) it last had, as remembered by the browser whose join creates it. See [ADR 0003](../../../docs/adr/0003-browsers-remember-room-settings.md).

**Client:**
- Every browser in a Room, whatever its role, notes the Room settings from each snapshot it gets, per Room ID, in localStorage under its own key (not in the Identity).
- It keeps the 20 most recently seen Rooms, the latest first, with no expiry, like `observerIn`.
- Every join to a Room sends this browser's Room settings for it, when it has some, alongside the Participant ID, name and role in `join` ([protocol.ts](../../../src/shared/protocol.ts), [use-room.ts](../../../src/client/use-room.ts)).
- The browser told that its join brought them back shows a notice: "Brought back this Room's Deck from your last visit." No notice when they match a new Room's (the default Deck, Auto Reveal on).
- Storage refused or unreadable: it joins without them, as today.

**Server:**
- `Rooms.join` ([rooms.ts](../../../src/server/rooms.ts)) passes them to the Room only when this join creates it. A join to a Room that exists ignores them.
- They are untrusted input. The Deck goes through the same rule as `setDeck` (`toDeck` in [deck.ts](../../../src/shared/deck.ts)), and Auto Reveal must be a boolean. Anything invalid falls back to the default for that one setting; the join itself is never refused over them.
- A join refused for any other reason (`server-full`, a bad name) leaves no Room behind, as today.
- The joiner learns its settings were used, so its browser can show the notice. Nobody else is told: for them the Room just has its Deck.

**Blocked by:** none

**Status:** ready-for-agent

- [ ] Room tests: a Room created with remembered Room settings starts with them; a join to an existing Room with other settings changes nothing; an invalid Deck or Auto Reveal falls back to the default; a refused join leaves no Room.
- [ ] Rooms tests: after the Room is removed (fake timers, a minute empty), the next join with settings brings them back.
- [ ] Unit tests for the client's store: 20 Rooms kept, latest first; unreadable storage gives none.
- [ ] Set a custom Deck and Auto Reveal off, everyone leaves, wait out the minute, rejoin: same Deck, Auto Reveal off, and the notice for the first one back only.
- [ ] A Voter's browser, not the Facilitator's, brings them back when it is first.
- [ ] Restart the dev server with a Room open: the Room comes back with its settings.
- [ ] Glossary's **Room settings** matches what was built.
- [ ] Checked in a browser with two Participants.
