import { describe, expect, it } from "vitest";
import type { ParticipantView } from "../../shared/protocol.js";
import { cooldownLeft, dingsAt, nudgeOfferOf } from "./nudge-offer.js";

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

describe("the pop-up ding", () => {
  const room = (
    participants: ParticipantView[],
    revealed = false,
    roomId = "a1b2c3",
  ) => ({ roomId, participants, revealed });

  it("plays when the last other Voter is left", () => {
    expect(
      dingsAt(
        room([voter("ana", true), voter("bruno", false), voter("caio", false)]),
        room(brunoHoldsOut),
        "ana",
      ),
    ).toBe(true);
  });

  it("plays when the Holdout changes hands within a Round", () => {
    // Bruno takes his Vote back as Caio's lands: Bruno is left instead of Caio.
    expect(
      dingsAt(
        room([voter("ana", true), voter("bruno", true), voter("caio", false)]),
        room([voter("ana", true), voter("bruno", false), voter("caio", true)]),
        "ana",
      ),
    ).toBe(true);
  });

  it("plays when an away Holdout comes back", () => {
    expect(
      dingsAt(
        room([voter("ana", true), voter("bruno", false, false)]),
        room([voter("ana", true), voter("bruno", false)]),
        "ana",
      ),
    ).toBe(true);
  });

  it("plays for an Observer too", () => {
    expect(
      dingsAt(
        room([voter("ana", false), voter("bruno", false), observer("olga")]),
        room([voter("ana", true), voter("bruno", false), observer("olga")]),
        "olga",
      ),
    ).toBe(true);
  });

  it("stays quiet on the first snapshot after joining or reloading, with a Holdout already there", () => {
    expect(dingsAt(null, room(brunoHoldsOut), "ana")).toBe(false);
  });

  it("stays quiet on the first snapshot in another Room, with a Holdout already there", () => {
    expect(
      dingsAt(
        room([voter("ana", true), voter("bruno", false), voter("caio", false)]),
        room(brunoHoldsOut, false, "d4e5f6"),
        "ana",
      ),
    ).toBe(false);
  });

  it("stays quiet while the same Holdout holds out", () => {
    expect(dingsAt(room(brunoHoldsOut), room(brunoHoldsOut), "ana")).toBe(
      false,
    );
  });

  it("stays quiet when the Holdout is away", () => {
    expect(
      dingsAt(
        room([
          voter("ana", true),
          voter("bruno", false),
          voter("caio", false, false),
        ]),
        room([
          voter("ana", true),
          voter("bruno", true),
          voter("caio", false, false),
        ]),
        "ana",
      ),
    ).toBe(false);
  });

  it("stays quiet for the Holdout themselves", () => {
    expect(
      dingsAt(
        room([voter("ana", false), voter("bruno", false), voter("caio", true)]),
        room(brunoHoldsOut),
        "bruno",
      ),
    ).toBe(false);
  });

  it("stays quiet when the Holdout votes, or the Round is Revealed", () => {
    expect(
      dingsAt(
        room(brunoHoldsOut),
        room([voter("ana", true), voter("bruno", true), observer("olga")]),
        "ana",
      ),
    ).toBe(false);
    expect(dingsAt(room(brunoHoldsOut), room(brunoHoldsOut, true), "ana")).toBe(
      false,
    );
  });
});
