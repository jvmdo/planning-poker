import { useEffect, useRef } from "react";
import type { ParticipantId } from "../shared/protocol";
import { shake } from "./lib/fun-animations";
import { nKeyDecision } from "./lib/n-key";
import type { NudgeOffer } from "./lib/nudge-offer";

/** Where typing an "n" means the letter, not a Nudge. */
const TEXT_FIELD = "input, textarea, select, [contenteditable]";

/**
 * The N key: pressing N anywhere on the page Nudges the Holdout when the tag at their seat would
 * let you, and during your cooldown shakes the tag ("can't yet") and sends nothing.
 */
export function useNKey(
  offer: NudgeOffer | null,
  nudge: (to: ParticipantId) => void,
) {
  // Read at the press, so the listener stays put while the offer and the cooldown change.
  const latest = useRef({ offer, nudge });
  useEffect(() => {
    latest.current = { offer, nudge };
  });

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target;
      const inField =
        target instanceof Element &&
        (target.closest(TEXT_FIELD) !== null ||
          (target as HTMLElement).isContentEditable);
      const decision = nKeyDecision(
        { ...pick(event), inField },
        latest.current.offer,
      );
      if (decision?.kind === "nudge") latest.current.nudge(decision.to);
      else if (decision?.kind === "shake") {
        const tag = document.querySelector<HTMLElement>("[data-nudge-tag]");
        if (tag) shake(tag);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
}

function pick({ key, ctrlKey, metaKey, altKey, repeat }: KeyboardEvent) {
  return { key, ctrlKey, metaKey, altKey, repeat };
}
