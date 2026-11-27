import { describe, expect, it } from "vitest";
import type { ParticipantView } from "../../shared/protocol.js";
import { nKeyDecision, type KeyPress } from "./n-key.js";
import type { NudgeOffer } from "./nudge-offer.js";

const bruno: ParticipantView = {
  id: "bruno",
  name: "Bruno",
  role: "voter",
  isFacilitator: false,
  hasVoted: false,
  vote: null,
  connected: true,
  ghost: null,
};

const canNudge: NudgeOffer = { holdout: bruno, cooldownFrom: null };

const n: KeyPress = {
  key: "n",
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  repeat: false,
  inField: false,
  defaultPrevented: false,
};

describe("the N key", () => {
  it("Nudges the Holdout when you can", () => {
    expect(nKeyDecision(n, canNudge)).toEqual({ kind: "nudge", to: "bruno" });
  });

  it("takes a capital N, as with Shift or Caps Lock", () => {
    expect(nKeyDecision({ ...n, key: "N" }, canNudge)).toEqual({
      kind: "nudge",
      to: "bruno",
    });
  });

  it("ignores other keys", () => {
    expect(nKeyDecision({ ...n, key: "m" }, canNudge)).toBeNull();
  });

  it("is ignored while typing in a field", () => {
    expect(nKeyDecision({ ...n, inField: true }, canNudge)).toBeNull();
  });

  it("is ignored with Ctrl, Cmd or Alt held", () => {
    expect(nKeyDecision({ ...n, ctrlKey: true }, canNudge)).toBeNull();
    expect(nKeyDecision({ ...n, metaKey: true }, canNudge)).toBeNull();
    expect(nKeyDecision({ ...n, altKey: true }, canNudge)).toBeNull();
  });

  it("is ignored while the key is held down and repeating", () => {
    expect(nKeyDecision({ ...n, repeat: true }, canNudge)).toBeNull();
  });

  it("is ignored when something on the page already handled the key", () => {
    expect(nKeyDecision({ ...n, defaultPrevented: true }, canNudge)).toBeNull();
  });

  it("says not yet, sending nothing, during your cooldown", () => {
    expect(nKeyDecision(n, { holdout: bruno, cooldownFrom: 1_000 })).toEqual({
      kind: "not-yet",
    });
  });

  it("does nothing with no one to Nudge", () => {
    expect(nKeyDecision(n, null)).toBeNull();
  });
});
