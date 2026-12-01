# Spec: What the browser remembers

Status: ready-for-agent

## Problem Statement

Most of the app's state lives in memory, in the browser and on the server, and is lost on a reload or when the server forgets a Room. Some of it is worth keeping. Today:
- the sidebar goes back to "collapsed below 1280 px" on every reload;
- the Ghost picker opens on a random Skin after you vented your Ghost;
- a Room that was removed (a minute after it emptied, or when the free instance slept or redeployed) comes back on the default Deck with Auto Reveal on, so a team with its own Deck types it in again at every meeting.

## Solution

Three things the browser keeps, each under its own ticket:
1. **Sidebar collapsed or expanded**, one choice per browser, once you've made it.
2. **The last Skin your Ghost wore**, kept after venting it, separate from whether your Ghost comes back by itself.
3. **Room settings** (the Deck and Auto Reveal) of the Rooms this browser was in, brought back by whoever's join creates the Room again (ADR 0003).

The vocabulary is in the glossary (**Room settings**, **Skin**, **Vent**, **Last Room**, **Observer**).

## Decisions

- **Memory only, unchanged:** the snapshot, Ghost moves, pending commands, notices, this browser's counts of Reactions, Throws, Ghost moves and the Nudge cooldown, the once-per-Observer Ghost comeback, the Round's reading, open menus and pickers, and the Deck dialog's draft. They are a copy of the server's state, something in flight, or this moment on the screen. A reload during a Nudge cooldown lets the Nudge button through once, and the server refuses it with a notice: accepted.
- **Storage only, read when needed, unchanged:** the Last Room and the Rooms this browser is an Observer in. They are read from storage each time so another tab's change is seen at once.
- **Kept in storage and in memory:** the theme (unchanged), the Identity (unchanged, gains the Ghost split of ticket 02), the sidebar (ticket 01), Room settings (ticket 03).
- **Where it's stored:** the Identity is who this browser is. The sidebar's choice and Room settings are not, so each has its own localStorage key, as the theme does. The Ghost's fields stay in the Identity.
- **Storage can fail:** private windows and blocked storage. Every read and write is wrapped as `identity.ts` and `theme.ts` do, and the page works as today without it.
- **The server stays memory-only** (ADR 0001). Only Room settings cross to it, as untrusted input on the join that creates a Room (ADR 0003).

## Out of Scope

- Remembering anything per tab (sessionStorage).
- The Round, Votes, Facilitator or Ghosts across a restart.
- A sound or motion setting.
