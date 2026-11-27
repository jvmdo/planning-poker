import type {
  ParticipantId,
  ParticipantView,
  RoomSnapshot,
} from "../shared/protocol";
import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { rumble } from "./lib/earthquake";
import { withMarkLabel, type RoundReading } from "./lib/vote-marks";
import { Logo } from "./logo";
import { ParticipantList, SMALL_CARD } from "./participant-list";
import { RoleToggle } from "./role-toggle";
import { ThemeSwitch } from "./theme-switch";
import type { PlayingNudge } from "./use-nudges";
import { VoteCard } from "./vote-card";

/** Below this window width the sidebar starts collapsed, to leave the table room. */
const COLLAPSE_BELOW_PX = 1280;

/** How far a small Card rumbles next to a seat Card: about their ratio in size. */
const SMALL_CARD_RUMBLE = 0.5;

/**
 * Who's in the Room, your role, Leave and the theme. Collapsed, it keeps only the logo, each
 * Voter's Card (names on hover) and the role switch as icons.
 */
export function Sidebar({
  snapshot,
  round,
  me,
  myId,
  onHandOver,
  onBecomeVoter,
  onBecomeObserver,
  onLeave,
  nudge,
}: {
  snapshot: RoomSnapshot;
  round: RoundReading;
  me: ParticipantView;
  myId: ParticipantId;
  /** Only given to the Facilitator. */
  onHandOver?: (to: ParticipantId) => void;
  onBecomeVoter: () => void;
  onBecomeObserver: () => void;
  onLeave: () => void;
  /** The burst of Nudges playing, if any: the Holdout's small Card rumbles with their seat. */
  nudge: PlayingNudge | null;
}) {
  const aside = useRef<HTMLElement>(null);
  useSmallCardRumble(aside, nudge, snapshot, myId);
  const [collapsed, setCollapsed] = useState(
    () => window.innerWidth < COLLAPSE_BELOW_PX,
  );
  const toggleLabel = collapsed ? "Expand the sidebar" : "Collapse the sidebar";
  const toggle = (
    <button
      aria-label={toggleLabel}
      title={toggleLabel}
      aria-expanded={!collapsed}
      onClick={() => setCollapsed((c) => !c)}
      className="text-muted-foreground hover:text-foreground rounded-md p-1"
    >
      {collapsed ? (
        <PanelLeftOpen aria-hidden className="size-4" />
      ) : (
        <PanelLeftClose aria-hidden className="size-4" />
      )}
    </button>
  );
  const roleToggle = (
    <RoleToggle
      name={me.name}
      role={me.role}
      onBecomeVoter={onBecomeVoter}
      onBecomeObserver={onBecomeObserver}
      compact={collapsed}
    />
  );

  return (
    <aside
      ref={aside}
      className={cn(
        "bg-secondary border-ink flex min-h-0 shrink-0 flex-col border-r-[3px]",
        collapsed ? "w-[72px] items-center" : "w-[300px]",
      )}
    >
      {/* Same height and rule as the status bar, so the two line up. */}
      <div
        className={cn(
          "border-ink flex h-20 w-full shrink-0 items-center border-b-4",
          collapsed ? "justify-center" : "px-5",
        )}
      >
        {collapsed ? (
          <h1>
            <Logo className="size-11" />
            <span className="sr-only">Planning Poker</span>
          </h1>
        ) : (
          <>
            <h1 className="font-display flex items-center gap-2 text-lg font-semibold whitespace-nowrap">
              <Logo className="size-12 shrink-0" />
              Planning Poker
            </h1>
            <span className="ml-auto">{toggle}</span>
          </>
        )}
      </div>
      {collapsed ? (
        <>
          <CollapsedVoters snapshot={snapshot} round={round} myId={myId} />
          <div className="flex w-full flex-col items-center gap-3 border-t py-4">
            {roleToggle}
            {toggle}
          </div>
        </>
      ) : (
        <>
          <ParticipantList
            participants={snapshot.participants}
            myId={myId}
            revealed={snapshot.revealed}
            markOf={round.markOf}
            onHandOver={onHandOver}
          />
          <div className="flex items-end justify-between gap-2 border-t p-4">
            {roleToggle}
            {/* The theme switch sets the width; Leave stretches to match it. */}
            <div className="flex flex-col gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-7.5 gap-1.5 px-0"
                onClick={onLeave}
              >
                <LogOut aria-hidden className="size-4" />
                Leave
              </Button>
              <ThemeSwitch />
            </div>
          </div>
        </>
      )}
    </aside>
  );
}

/** Each Voter's Card, without names; the name shows on hover and is read by screen readers. */
function CollapsedVoters({
  snapshot,
  round,
  myId,
}: {
  snapshot: RoomSnapshot;
  round: RoundReading;
  myId: ParticipantId;
}) {
  const voters = snapshot.participants.filter((p) => p.role === "voter");
  return (
    <ul
      aria-label="Voters"
      className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto py-3"
    >
      {voters.map((p) => {
        const name = p.id === myId ? `${p.name} (you)` : p.name;
        const mark = round.markOf(p.id);
        return (
          <li
            key={p.id}
            // Screen readers hear "Outlier" from the Card itself.
            title={withMarkLabel(name, mark)}
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-lg",
              p.id === myId && "bg-background",
              !p.connected && "opacity-50",
            )}
          >
            <span className="sr-only">{name}</span>
            <span {...{ [SMALL_CARD]: p.id }} className="flex">
              <VoteCard
                participant={p}
                revealed={snapshot.revealed}
                size="small"
                mark={mark}
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * While a burst of Nudges plays, the Holdout's small Card in the sidebar (expanded or collapsed)
 * rumbles along with their seat Card on the Table: as long and as hard, scaled to its size, with no
 * cracks, and ringed in red instead under reduced motion. Not on the Holdout's own screen, which
 * shakes instead. It restarts at the burst's level each time it grows, and stops at once when the
 * Holdout's Vote lands or the Round is Revealed, as the seat's does. Display only: nothing here
 * Nudges.
 */
function useSmallCardRumble(
  sidebar: RefObject<HTMLElement | null>,
  nudge: PlayingNudge | null,
  snapshot: RoomSnapshot,
  myId: ParticipantId,
) {
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!nudge || nudge.to === myId) return;
    const card = sidebar.current?.querySelector<HTMLElement>(
      `[${SMALL_CARD}="${CSS.escape(nudge.to)}"]`,
    );
    if (!card) return;
    stop.current?.();
    stop.current = rumble(card, nudge.level, SMALL_CARD_RUMBLE);
  }, [sidebar, nudge, myId]);

  const holdoutAnswered =
    snapshot.revealed ||
    !!snapshot.participants.find((p) => p.id === nudge?.to)?.hasVoted;
  useEffect(() => {
    if (holdoutAnswered) stop.current?.();
  }, [holdoutAnswered]);
  useEffect(() => () => stop.current?.(), []);
}
