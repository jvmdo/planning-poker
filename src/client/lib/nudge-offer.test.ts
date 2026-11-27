import { describe, expect, it } from "vitest";
import type { ParticipantView } from "../../shared/protocol.js";
import { cooldownLeft, nudgeOfferOf } from "./nudge-offer.js";

function voter(
  id: string,
  hasVoted: boolean,
  connected = true,
): ParticipantView {
  return {
    id,
    name: id[0]!.toUpperCase() + id.slice(1),
    role: "voter",
    isFacilitator: false,
    hasVoted,
    vote: null,
    connected,
    ghost: null,
  };
}

function observer(id: string): ParticipantView {
  return { ...voter(id, false), role: "observer" };
}

const brunoHoldsOut = [
  voter("ana", true),
  voter("bruno", false),
  observer("olga"),
];

describe("the Nudge on offer", () => {
  it("is the Holdout, ready, for another Voter", () => {
    const offer = nudgeOfferOf(
      { participants: brunoHoldsOut, revealed: false },
      "ana",
      null,
    );
    expect(offer?.holdout.name).toBe("Bruno");
    expect(offer?.cooldownFrom).toBeNull();
  });

  it("is the Holdout for an Observer too", () => {
    expect(
      nudgeOfferOf(
        { participants: brunoHoldsOut, revealed: false },
        "olga",
        null,
      )?.holdout.id,
    ).toBe("bruno");
  });

  it("says when your cooldown started, while you're cooling down", () => {
    expect(
      nudgeOfferOf(
        { participants: brunoHoldsOut, revealed: false },
        "ana",
        1234,
      )?.cooldownFrom,
    ).toBe(1234);
  });

  it("is nothing for the Holdout themselves", () => {
    expect(
      nudgeOfferOf(
        { participants: brunoHoldsOut, revealed: false },
        "bruno",
        null,
      ),
    ).toBeNull();
  });

  it("is nothing while the Holdout is away", () => {
    expect(
      nudgeOfferOf(
        {
          participants: [voter("ana", true), voter("bruno", false, false)],
          revealed: false,
        },
        "ana",
        null,
      ),
    ).toBeNull();
  });

  it("is nothing while two Voters haven't voted", () => {
    expect(
      nudgeOfferOf(
        {
          participants: [
            voter("ana", false),
            voter("bruno", false),
            voter("caio", true),
          ],
          revealed: false,
        },
        "caio",
        null,
      ),
    ).toBeNull();
  });

  it("is nothing once the Round is Revealed", () => {
    expect(
      nudgeOfferOf(
        { participants: brunoHoldsOut, revealed: true },
        "ana",
        null,
      ),
    ).toBeNull();
  });
});

describe("what's left of your cooldown", () => {
  it("is all of it the moment you Nudge", () => {
    expect(cooldownLeft(10_000, 10_000)).toEqual({ seconds: 5, share: 1 });
  });

  it("counts whole seconds down, rounding up, as the bar drains", () => {
    expect(cooldownLeft(10_000, 11_000)).toEqual({ seconds: 4, share: 0.8 });
    expect(cooldownLeft(10_000, 13_750)).toEqual({ seconds: 2, share: 0.25 });
    expect(cooldownLeft(10_000, 14_900).seconds).toBe(1);
  });

  it("is nothing once 5 seconds have passed", () => {
    expect(cooldownLeft(10_000, 15_000)).toEqual({ seconds: 0, share: 0 });
    expect(cooldownLeft(10_000, 99_000)).toEqual({ seconds: 0, share: 0 });
  });

  it("is never more than all of it, if the clock steps back", () => {
    expect(cooldownLeft(10_000, 9_000)).toEqual({ seconds: 5, share: 1 });
  });
});
