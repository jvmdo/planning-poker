import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rememberCollapsed, startsCollapsed } from "./sidebar-choice.js";

/** A browser's storage, as plain as `localStorage`. */
function fakeStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  };
}

describe("whether the sidebar starts collapsed", () => {
  beforeEach(() => vi.stubGlobal("localStorage", fakeStorage()));
  afterEach(() => vi.unstubAllGlobals());

  it("follows the window's width in a browser that never clicked", () => {
    expect(startsCollapsed(1279)).toBe(true);
    expect(startsCollapsed(1280)).toBe(false);
  });

  it("stays collapsed after a collapse, in a wide window", () => {
    rememberCollapsed(true);
    expect(startsCollapsed(1920)).toBe(true);
  });

  it("stays expanded after an expand, in a narrow window", () => {
    rememberCollapsed(false);
    expect(startsCollapsed(390)).toBe(false);
  });

  it("follows the window's width when storage is blocked, without throwing", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    rememberCollapsed(false);
    expect(startsCollapsed(390)).toBe(true);
    expect(startsCollapsed(1920)).toBe(false);
  });

  it("follows the window's width when what's saved isn't a choice", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => "sideways",
      setItem: () => {},
    });
    expect(startsCollapsed(390)).toBe(true);
    expect(startsCollapsed(1920)).toBe(false);
  });
});
