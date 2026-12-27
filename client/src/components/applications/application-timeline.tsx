import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { STAGE_LABELS, STAGE_UPDATE_LABELS, type ApplicationStage, type TrackedEvent } from "@shared/applicationTracking";

/** Dates are stored without a time, so they are formatted in UTC to never shift by a day. */
export function formatStageDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function stageTone(stage: ApplicationStage): string {
  if (stage === "offer_received") return "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/40";
  if (stage === "rejected") return "bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/40";
  return "bg-primary/10 text-blue-800 dark:text-blue-300 border-primary/35";
}

export function StageBadge({ stage, className }: { stage: ApplicationStage; className?: string }) {
  return (
    <Badge variant="outline" className={cn("text-xs font-semibold whitespace-nowrap", stageTone(stage), className)}>
      {STAGE_LABELS[stage]}
    </Badge>
  );
}

export function ApplicationTimeline({ events, label }: { events: TrackedEvent[]; label: string }) {
  return (
    <ol aria-label={label} className="space-y-0">
      {events.map((event, index) => {
        const isLast = index === events.length - 1;
        const rejected = event.stage === "rejected";
        const placed = event.stage === "offer_received";
        return (
          <li key={event.id} className="flex gap-3">
            <div className="flex flex-col items-center" aria-hidden="true">
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white",
                  rejected ? "bg-rose-600" : placed ? "bg-emerald-700" : "bg-primary",
                )}
              >
                {rejected ? <X className="h-3 w-3" /> : <Check className="h-3 w-3" />}
              </span>
              {!isLast && <span className="w-px flex-1 bg-border" />}
            </div>
            <div className={cn("min-w-0 flex-1", !isLast && "pb-4")}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="text-sm font-medium text-foreground">{STAGE_UPDATE_LABELS[event.stage]}</p>
                <time dateTime={event.eventDate} className="text-xs tabular-nums text-muted-foreground">
                  {formatStageDate(event.eventDate)}
                </time>
              </div>
              {event.note && <p className="mt-0.5 text-xs text-muted-foreground break-words">{event.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
