import type { RoomId } from "../../shared/protocol";
import { parseRoomId } from "../../shared/room-id";
import {
  roomSettingsOf,
  sameRoomSettings,
  toRoomSettings,
  type RoomSettings,
} from "../../shared/room-settings";

/** Not in the Identity: Room settings are the Room's, not who this browser is. */
const STORAGE_KEY = "planning-poker:room-settings";
/** How many Rooms this browser remembers the settings of, the most recently seen kept. */
const MAX_REMEMBERED_ROOMS = 20;

type RememberedRoom = { room: RoomId } & RoomSettings;

/** What's stored, the latest Room first. Nothing when storage is refused or unreadable. */
function load(): RememberedRoom[] {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]",
    );
    if (!Array.isArray(stored)) return [];
    return stored
      .flatMap((entry: unknown) => {
        const room = parseRoomId(
          (entry as Partial<RememberedRoom> | null)?.room,
        );
        return room ? [{ room, ...toRoomSettings(entry) }] : [];
      })
      .slice(0, MAX_REMEMBERED_ROOMS);
  } catch {
    return [];
  }
}

/**
 * The Room settings this browser last saw in `roomId`, to bring the Room back with should the
 * server have forgotten it (ADR 0003). Null for a Room it hasn't seen lately.
 */
export function rememberedRoomSettings(roomId: RoomId): RoomSettings | null {
  const entry = load().find(({ room }) => room === roomId);
  return entry ? roomSettingsOf(entry) : null;
}

/** Remembers `settings` as `roomId`'s, making it the latest Room seen. */
export function rememberRoomSettings(
  roomId: RoomId,
  settings: RoomSettings,
): void {
  const stored = load();
  const latest = stored[0];
  // Every snapshot comes here: one that changes nothing writes nothing.
  if (latest?.room === roomId && sameRoomSettings(latest, settings)) return;
  const others = stored.filter(({ room }) => room !== roomId);
  const next = [{ room: roomId, ...roomSettingsOf(settings) }, ...others].slice(
    0,
    MAX_REMEMBERED_ROOMS,
  );
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the Room comes back on a new Room's settings, as before.
  }
}
