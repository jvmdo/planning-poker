import { useState, type FocusEvent } from "react";
import type { FunEvent } from "../shared/fun";
import type { ParticipantView } from "../shared/protocol";
import { cn } from "@/lib/utils";
import type { VoteMark } from "./lib/vote-marks";
import { coolingDown, type NudgeOffer } from "./lib/nudge-offer";
import { FunMenu, type FunItem } from "./fun-menu";
import { NudgeTag } from "./nudge-tag";
import { VoteCard } from "./vote-card";

/**
 * A Voter's seat at the table: their Card and name. Hovering or clicking the Card opens a menu
 * above or below it; a click keeps it open, so it works by touch and from the keyboard.
 *
 * The Holdout's seat, while you could Nudge them, has a tag above the Card (see NudgeTag). While
 * you can Nudge, the Card has a pulsing ring, a click on it or the tag Nudges, and no menu opens.
 * During your cooldown it's an ordinary seat again, except that the hover or focus that was on it
 * when the cooldown began doesn't open the menu: only a new hover, focus or click does.
 */
export function TableSeat({
  participant: p,
  isMe,
  revealed,
  mark,
  left,
  top,
  menu,
  menuLabel,
  open,
  onToggle,
  onHover,
  onClose,
  onSent,
  cardRef,
  offer,
  onNudge,
}: {
  participant: ParticipantView;
  isMe: boolean;
  revealed: boolean;
  mark: VoteMark | null;
  /** Where on the table's edge, as percentages of its box. */
  left: number;
  top: number;
  menu: FunItem[];
  menuLabel: string;
  open: boolean;
  onToggle: () => void;
  onHover: () => void;
  onClose: () => void;
  /** Plays what you just sent at once, rather than waiting for the server's echo. */
  onSent: (event: FunEvent) => void;
  cardRef: (element: HTMLButtonElement | null) => void;
  /** Set on the Holdout's seat while you could Nudge them: when your cooldown started, or null. */
  offer: Pick<NudgeOffer, "cooldownFrom"> | null;
  onNudge: () => void;
}) {
  // Seats in the bottom half open their menu upwards, the rest downwards.
  const menuAbove = top > 60;
  const nudgeReady = offer !== null && !coolingDown(offer);
  const cardLabel = offer
    ? nudgeReady
      ? `Nudge ${p.name}`
      : `Nudge ${p.name} again in a moment, or throw something`
    : isMe
      ? "Your Card: send a Reaction"
      : `Throw something at ${p.name}`;
  /**
   * The hover and the focus left on the seat when your cooldown began, which don't open the menu.
   * Each is forgotten once the pointer or the focus leaves or comes back.
   */
  const [stale, setStale] = useState({ hover: false, focus: false });
  const [wasReady, setWasReady] = useState(nudgeReady);
  if (wasReady !== nudgeReady) {
    setWasReady(nudgeReady);
    if (!nudgeReady && offer) setStale({ hover: true, focus: true });
  }
  const freshHover = () => setStale((s) => ({ ...s, hover: false }));
  /** A focus moving in from outside the seat, or out of it, is a fresh one. */
  const freshFocus = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget))
      setStale((s) => ({ ...s, focus: false }));
  };
  const onCardClick = nudgeReady ? onNudge : onToggle;

  return (
    <li
      data-seat
      data-menu-host
      style={{ left: `${left}%`, top: `${top}%` }}
      onMouseEnter={() => {
        freshHover();
        onHover();
      }}
      onMouseLeave={freshHover}
      onFocus={freshFocus}
      onBlur={freshFocus}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        onClose();
        (document.activeElement as HTMLElement | null)?.blur();
      }}
      className={cn(
        "group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 focus-within:z-20 hover:z-20",
        // The tag is drawn above the seats next to it, and under an open menu and the toast.
        offer && "z-[15]",
        open && "z-20",
        !p.connected && "opacity-50",
      )}
    >
      {offer && <NudgeTag offer={offer} onClick={onCardClick} />}
      <button
        ref={cardRef}
        aria-label={cardLabel}
        title={cardLabel}
        aria-expanded={nudgeReady ? undefined : open}
        onClick={onCardClick}
        className={cn(
          "relative grid cursor-pointer rounded-[clamp(6px,0.6vw,11px)] transition-transform outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          // The pulsing ring already invites the click, and grown with the Card it would cover the
          // tag above and the name below.
          !nudgeReady && "group-hover:scale-110",
        )}
      >
        <VoteCard participant={p} revealed={revealed} size="seat" mark={mark} />
        {nudgeReady && (
          <span
            aria-hidden
            className="ring-pop-1 motion-safe:animate-nudge-ready pointer-events-none absolute -inset-1 rounded-[clamp(8px,0.8vw,14px)] ring-4"
          />
        )}
      </button>
      {offer && (
        // Below sm, the seat's tap area is at least 44 × 44 px, centred on the tag and the Card.
        <span
          aria-hidden
          onClick={onCardClick}
          className="absolute top-0 left-1/2 h-[calc(100%-1.5rem)] min-h-11 w-full min-w-11 -translate-x-1/2 cursor-pointer sm:hidden"
        />
      )}
      <span
        className={cn(
          "bg-card border-ink max-w-28 truncate rounded-full border-2 px-2 text-xs",
          isMe && "font-semibold",
        )}
      >
        {p.name}
        {isMe && " (you)"}
      </span>
      {/* The padding bridges the gap to the Card, so the menu stays open on the way over. */}
      {!nudgeReady && (
        <div
          className={cn(
            "absolute left-1/2 hidden -translate-x-1/2",
            !stale.focus && "group-focus-within:block",
            !stale.hover && "group-hover:block",
            open && "block",
            menuAbove ? "bottom-full pb-2" : "top-full pt-2",
          )}
        >
          <FunMenu items={menu} label={menuLabel} onSent={onSent} />
        </div>
      )}
    </li>
  );
}
