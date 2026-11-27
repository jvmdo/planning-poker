import { useEffect, useRef } from "react";
import type { ParticipantId } from "../shared/protocol";
import { shake } from "./lib/fun-animations";
import { nKeyDecision, type KeyPress } from "./lib/n-key";
import type { NudgeOffer } from "./lib/nudge-offer";
import { NUDGE_TAG } from "./nudge-tag";

/** Form fields, where typing an "n" means the letter, not a Nudge. Editable text is one too. */
const TEXT_FIELD = "input, textarea, select";

/**
 * The N key: pressing N anywhere on the page Nudges the Holdout when the tag at their seat would
 * let you, and during your cooldown shakes the tag ("not yet") and sends nothing.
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
      const decision = nKeyDecision(keyPressOf(event), latest.current.offer);
      if (decision?.kind === "nudge") latest.current.nudge(decision.to);
      else if (decision?.kind === "not-yet") {
        const tag = document.querySelector<HTMLElement>(`[${NUDGE_TAG}]`);
        if (tag) shake(tag);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
}

/** A key press as the N key reads it. */
function keyPressOf(event: KeyboardEvent): KeyPress {
  const { key, ctrlKey, metaKey, altKey, repeat, defaultPrevented } = event;
  return {
    key,
    ctrlKey,
    metaKey,
    altKey,
    repeat,
    defaultPrevented,
    inField: isTextField(event.target),
  };
}

/** Whether a key press landed where it types: a form field, or text that's really editable. */
function isTextField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.closest(TEXT_FIELD) !== null)
  );
}
