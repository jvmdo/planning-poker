# Browsers remember Room settings; the server still forgets every Room

ADR 0001 keeps every Room in memory only, and ADR 0002 removes a Room a minute after it empties. Render's free instance also sleeps after ~15 minutes, so a team that meets weekly always found its Room back on the default Deck. Instead of persisting Rooms on the server, every browser in a Room remembers the Room settings (the Deck and Auto Reveal) from each snapshot it sees, for its 20 most recent Rooms, with no expiry. The browser whose join creates the Room again sends its copy along, and the server uses it, validated like any Deck change, only for that join; it is told it brought them back. The server stays memory-only, as 0001 wants.

## Considered Options

- **Leave it**: rejected. Retyping a custom Deck at every meeting is the one gap 0001's "nothing worth persisting" left.
- **Persist Rooms on the server**: rejected. It reverses 0001 and brings back a store to run.
- **Only the last Facilitator's browser remembers**: rejected. After a restart the first one back becomes Facilitator, often someone else, and the settings would be lost.
- **Offer to restore instead of restoring**: rejected. It adds a question on the first screen after the service wakes, and the Facilitator can change the settings anyway.

## Consequences

- Since any URL is a Room (0002), someone who used a Room ID long ago, with another team, may recreate it with their old Deck. That is rare, and the Facilitator changes it as usual.
- The settings a joiner sends are untrusted input, and are ignored by any join that doesn't create the Room.
