import { NUDGE_COOLDOWN_MS } from "../../shared/fun.js";
import { holdoutOf } from "../../shared/holdout.js";
import type {
  ParticipantId,
  ParticipantView,
  RoomId,
  RoomSnapshot,
} from "../../shared/protocol.js";

/**
 * The Nudge this browser offers you: the Holdout you could Nudge, and whether you're cooling down
 * after your last Nudge. The tag at the Holdout's seat, the N key and the pop-up ding all read it.
 */
export interface NudgeOffer {
  /** The Holdout: someone other than you, and not away. */
  holdout: ParticipantView;
  /**
   * When your cooldown started, in `Date.now()` milliseconds, while you can't Nudge again yet;
   * null when you can Nudge now.
   */
  cooldownFrom: number | null;
}

/**
 * Whether you're cooling down after your last Nudge, rather than able to Nudge now. The one place
 * that tells the two apart, for the tag, the seat, the Table and the N key.
 */
export function coolingDown<Offer extends Pick<NudgeOffer, "cooldownFrom">>(
  offer: Offer,
): offer is Offer & { cooldownFrom: number } {
  return offer.cooldownFrom !== null;
}

/**
 * The Nudge on offer, or null when there's no one you could Nudge: the Holdout rule names nobody,
 * names you, or names someone who's away. It's offered during your cooldown too, which
 * `cooldownFrom` tells apart.
 */
export function nudgeOfferOf(
  snapshot: Pick<RoomSnapshot, "participants" | "revealed">,
  myId: ParticipantId,
  cooldownFrom: number | null,
): NudgeOffer | null {
  const holdoutId = holdoutOf(snapshot.participants, snapshot.revealed);
  const holdout = snapshot.participants.find(
    (p) => p.id === holdoutId && p.id !== myId && p.connected,
  );
  return holdout ? { holdout, cooldownFrom } : null;
}

/** A snapshot as the pop-up ding reads it, with the Room it came from. */
export type DingView = Pick<RoomSnapshot, "participants" | "revealed"> & {
  roomId: RoomId;
};

/**
 * Whether the pop-up ding plays as the Room goes from `previous` to `next`: someone has just
 * become a Holdout you can Nudge. That's a new Holdout, the Holdout changing hands, or an away
 * Holdout coming back. With no `previous` from the same Room (the first snapshot after joining,
 * reloading or moving to another Room), a Holdout who was already there isn't news, so it stays
 * quiet.
 */
export function dingsAt(
  previous: DingView | null,
  next: DingView,
  myId: ParticipantId,
): boolean {
  if (!previous || previous.roomId !== next.roomId) return false;
  const now = nudgeOfferOf(next, myId, null)?.holdout.id;
  return (
    now !== undefined && now !== nudgeOfferOf(previous, myId, null)?.holdout.id
  );
}

/**
 * What's left of your cooldown at `now`, for the tag's countdown: whole `seconds`, rounded up, and
 * the `share` of the cooldown still to run, from 1 down to 0, for its draining bar.
 */
export function cooldownLeft(
  cooldownFrom: number,
  now: number,
): { seconds: number; share: number } {
  const ms = Math.min(
    NUDGE_COOLDOWN_MS,
    Math.max(0, NUDGE_COOLDOWN_MS - (now - cooldownFrom)),
  );
  return { seconds: Math.ceil(ms / 1000), share: ms / NUDGE_COOLDOWN_MS };
}
