import { useEffect, useRef } from "react";
import type { ParticipantId, RoomSnapshot } from "../shared/protocol";
import type { PlayingNudge } from "./use-nudges";

/**
 * Plays an effect for a burst of Nudges somewhere on everyone's screen but the Holdout's own, which
 * shakes instead: the earthquake at their seat, or the rumble of their small Card. `find` looks up
 * where it plays, and nothing plays if that's not on the page. Each time the burst grows it starts
 * again at the burst's level, never stacked. It stops at once when the Holdout's Vote lands or the
 * Round is Revealed, as their shake does, and when the component goes.
 */
export function usePlayingNudgeEffect<Place>(
  nudge: PlayingNudge | null,
  snapshot: Pick<RoomSnapshot, "participants" | "revealed">,
  myId: ParticipantId,
  find: (holdout: ParticipantId) => Place | null,
  play: (place: Place, level: number) => () => void,
) {
  /** Stops the effect playing, if one is. */
  const stop = useRef<(() => void) | null>(null);
  // Read when the burst grows, so a new render's callbacks don't restart it.
  const latest = useRef({ find, play });
  useEffect(() => {
    latest.current = { find, play };
  });

  useEffect(() => {
    if (!nudge || nudge.to === myId) return;
    const place = latest.current.find(nudge.to);
    if (place === null) return;
    stop.current?.();
    stop.current = latest.current.play(place, nudge.level);
  }, [nudge, myId]);

  const holdoutAnswered =
    snapshot.revealed ||
    !!snapshot.participants.find((p) => p.id === nudge?.to)?.hasVoted;
  useEffect(() => {
    if (holdoutAnswered) stop.current?.();
  }, [holdoutAnswered]);
  useEffect(() => () => stop.current?.(), []);
}
