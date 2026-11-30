import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  rememberedRoomSettings,
  rememberRoomSettings,
} from "./room-settings.js";

/** A browser's storage, as plain as `localStorage`. */
function fakeStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  };
}

const custom = { deck: [1, 2, 3, 5, 8], autoReveal: false };

describe("the Room settings a browser remembers", () => {
  beforeEach(() => vi.stubGlobal("localStorage", fakeStorage()));
  afterEach(() => vi.unstubAllGlobals());

  it("are none for a Room this browser has never been in", () => {
    expect(rememberedRoomSettings("team-alpha")).toBeNull();
  });

  it("are the ones last seen in each Room", () => {
    rememberRoomSettings("team-alpha", custom);
    rememberRoomSettings("team-beta", { deck: [3, 5], autoReveal: true });
    rememberRoomSettings("team-alpha", { deck: [1, 2], autoReveal: true });

    expect(rememberedRoomSettings("team-alpha")).toEqual({
      deck: [1, 2],
      autoReveal: true,
    });
    expect(rememberedRoomSettings("team-beta")).toEqual({
      deck: [3, 5],
      autoReveal: true,
    });
  });

  it("are kept for the 20 Rooms seen most recently", () => {
    for (let n = 1; n <= 21; n++) rememberRoomSettings(`room-${n}`, custom);

    expect(rememberedRoomSettings("room-1")).toBeNull();
    expect(rememberedRoomSettings("room-2")).toEqual(custom);
    expect(rememberedRoomSettings("room-21")).toEqual(custom);
  });

  it("count a Room seen again as the latest, so it outlasts Rooms seen since it was first", () => {
    for (let n = 1; n <= 20; n++) rememberRoomSettings(`room-${n}`, custom);
    rememberRoomSettings("room-1", custom);
    rememberRoomSettings("room-21", custom);

    expect(rememberedRoomSettings("room-1")).toEqual(custom);
    expect(rememberedRoomSettings("room-2")).toBeNull();
  });

  it("are none when what's stored isn't a list of Rooms", () => {
    localStorage.setItem("planning-poker:room-settings", '{"team-alpha":1}');

    expect(rememberedRoomSettings("team-alpha")).toBeNull();
  });

  it("are none when storage can't be read, and remembering then changes nothing", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });

    expect(() => rememberRoomSettings("team-alpha", custom)).not.toThrow();
    expect(rememberedRoomSettings("team-alpha")).toBeNull();
  });

  it("are none when what's stored isn't JSON", () => {
    localStorage.setItem("planning-poker:room-settings", "{not json");

    expect(rememberedRoomSettings("team-alpha")).toBeNull();
  });
});
