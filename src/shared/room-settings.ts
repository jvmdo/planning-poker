import { DEFAULT_DECK, sameDeck, toDeck, type Deck } from "./deck.js";

/** The Deck and Auto Reveal of a Room, which browsers remember to bring it back with (ADR 0003). */
export interface RoomSettings {
  deck: Deck;
  autoReveal: boolean;
}

/** The Room settings a new Room starts with. */
export const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  deck: DEFAULT_DECK,
  autoReveal: true,
};

/**
 * Room settings from an untrusted value. The Deck goes through the rule a Deck change does, and
 * each setting that isn't valid is a new Room's instead.
 */
export function toRoomSettings(value: unknown): RoomSettings {
  const { deck, autoReveal } =
    typeof value === "object" && value !== null
      ? (value as Record<string, unknown>)
      : {};
  const checked = Array.isArray(deck) ? toDeck(deck) : null;
  return {
    deck: checked?.ok ? checked.deck : DEFAULT_ROOM_SETTINGS.deck,
    autoReveal:
      typeof autoReveal === "boolean"
        ? autoReveal
        : DEFAULT_ROOM_SETTINGS.autoReveal,
  };
}

/** Just the Room settings of `value`, such as a snapshot or a remembered Room. */
export function roomSettingsOf({
  deck,
  autoReveal,
}: RoomSettings): RoomSettings {
  return { deck, autoReveal };
}

export function sameRoomSettings(a: RoomSettings, b: RoomSettings): boolean {
  return sameDeck(a.deck, b.deck) && a.autoReveal === b.autoReveal;
}
