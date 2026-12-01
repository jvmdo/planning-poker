import type { ParticipantId } from "../../shared/protocol.js";
import { coolingDown, type NudgeOffer } from "./nudge-offer.js";

/**
 * A key press, as the N key reads it, with whether it landed in a text field and whether something
 * on the page has already handled it.
 */
export interface KeyPress {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  repeat: boolean;
  inField: boolean;
  defaultPrevented: boolean;
}

/** What pressing a key does: Nudge the Holdout, say "not yet" by shaking the tag, or nothing. */
export type NKeyDecision =
  { kind: "nudge"; to: ParticipantId } | { kind: "not-yet" } | null;

/**
 * What a key press does, given the Nudge on offer: N Nudges the Holdout exactly when the tag at
 * their seat would, and during your cooldown says "not yet" instead. It's ignored in a text field,
 * with Ctrl, Cmd or Alt held, while the key repeats, once something on the page has handled it,
 * and with no one to Nudge.
 */
export function nKeyDecision(
  press: KeyPress,
  offer: NudgeOffer | null,
): NKeyDecision {
  if (press.key !== "n" && press.key !== "N") return null;
  if (press.ctrlKey || press.metaKey || press.altKey) return null;
  if (press.repeat || press.inField || press.defaultPrevented || !offer)
    return null;
  return coolingDown(offer)
    ? { kind: "not-yet" }
    : { kind: "nudge", to: offer.holdout.id };
}
