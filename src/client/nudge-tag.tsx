import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { cooldownLeft, coolingDown, type NudgeOffer } from "./lib/nudge-offer";

/** Marks the tag, for whatever needs to find it on the page (see useNKey). */
export const NUDGE_TAG = "data-nudge-tag";

/** How often the countdown and its bar move on. */
const TICK_MS = 100;

/**
 * The tag above the Holdout's seat Card, while you could Nudge them: "👉 Nudge [N]", popping in,
 * when you can; during your cooldown, a grey "⏳ Nudge again in 4s" with a bar that drains. Below
 * `sm` it shortens to "👉 Nudge" and "⏳ 4s". Hidden from screen readers, since the Card's label
 * says it all.
 */
export function NudgeTag({
  offer,
  onClick,
}: {
  /** The Nudge on offer at this seat: whether you can Nudge now, or are cooling down. */
  offer: Pick<NudgeOffer, "cooldownFrom">;
  onClick: () => void;
}) {
  const ready = !coolingDown(offer);
  return (
    // Not a button: the Card is the control, and the tag only widens what a click lands on.
    <span
      aria-hidden
      {...{ [NUDGE_TAG]: "" }}
      onClick={onClick}
      className={cn(
        "font-display border-ink relative flex cursor-pointer items-center overflow-hidden rounded-full border-2 px-2 text-xs font-semibold whitespace-nowrap select-none",
        ready
          ? "bg-pop-1 text-ink motion-safe:animate-pop"
          : "bg-card text-muted-foreground tabular-nums",
      )}
    >
      {coolingDown(offer) ? (
        <Countdown cooldownFrom={offer.cooldownFrom} />
      ) : (
        <>
          👉 Nudge
          <kbd className="border-ink/60 bg-background/50 ml-1 hidden rounded border px-1 font-mono text-[0.85em] leading-tight sm:inline">
            N
          </kbd>
        </>
      )}
    </span>
  );
}

function Countdown({ cooldownFrom }: { cooldownFrom: number }) {
  const { seconds, share } = cooldownLeft(cooldownFrom, useNow());
  return (
    <>
      {/* The bar drains as the cooldown runs out. */}
      <span
        className="bg-pop-1/35 absolute inset-y-0 left-0 transition-[width] duration-100 ease-linear"
        style={{ width: `${share * 100}%` }}
      />
      <span className="relative">
        ⏳ <span className="hidden sm:inline">Nudge again in </span>
        {seconds}s
      </span>
    </>
  );
}

/** The time, in `Date.now()` milliseconds, moving on every tick while mounted. */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}
