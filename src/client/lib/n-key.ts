import type { ParticipantId } from "../../shared/protocol.js";
import type { NudgeOffer } from "./nudge-offer.js";

/** A key press, as the N key reads it, with whether it landed in a text field. */
export interface KeyPress {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  repeat: boolean;
  inField: boolean;
}

/** What pressing a key does: Nudge the Holdout, shake the tag, or nothing. */
export type NKeyDecision =
  { kind: "nudge"; to: ParticipantId } | { kind: "shake" } | null;

/**
 * What a key press does, given the Nudge on offer: N Nudges the Holdout exactly when the tag at
 * their seat would, and during your cooldown shakes the tag instead. It's ignored in a text field,
 * with Ctrl, Cmd or Alt held, while the key repeats, and with no one to Nudge.
 */
export function nKeyDecision(
  press: KeyPress,
  offer: NudgeOffer | null,
): NKeyDecision {
  if (press.key !== "n" && press.key !== "N") return null;
  if (press.ctrlKey || press.metaKey || press.altKey) return null;
  if (press.repeat || press.inField || !offer) return null;
  return offer.cooldownFrom === null
    ? { kind: "nudge", to: offer.holdout.id }
    : { kind: "shake" };
}
