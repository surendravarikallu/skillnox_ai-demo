// Rules for the student's own record of a job application. Used by the server to
// validate updates and by the browser to offer only the updates that are allowed.

export const APPLICATION_STAGES = [
  "applied",
  "oa_received",
  "oa_completed",
  "interview_scheduled",
  "interview_completed",
  "offer_received",
  "rejected",
] as const;

export type ApplicationStage = (typeof APPLICATION_STAGES)[number];

export const STAGE_LABELS: Record<ApplicationStage, string> = {
  applied: "Applied",
  oa_received: "OA link received",
  oa_completed: "OA completed",
  interview_scheduled: "Interview scheduled",
  interview_completed: "Interview completed",
  offer_received: "Placed",
  rejected: "Rejected",
};

/** Wording for the update itself, where it differs from the resulting stage. */
export const STAGE_UPDATE_LABELS: Record<ApplicationStage, string> = {
  ...STAGE_LABELS,
  offer_received: "Offer letter received",
  rejected: "Rejection received",
};

const NEXT_STAGES: Record<ApplicationStage, readonly ApplicationStage[]> = {
  applied: ["oa_received", "interview_scheduled", "offer_received", "rejected"],
  oa_received: ["oa_completed", "rejected"],
  // A second assessment or a further interview round repeats the earlier stage.
  oa_completed: ["interview_scheduled", "oa_received", "offer_received", "rejected"],
  interview_scheduled: ["interview_completed", "rejected"],
  interview_completed: ["interview_scheduled", "offer_received", "rejected"],
  offer_received: [],
  rejected: [],
};

export interface StageEvent {
  stage: ApplicationStage;
  eventDate: string; // YYYY-MM-DD
}

export function isApplicationStage(value: unknown): value is ApplicationStage {
  return typeof value === "string" && (APPLICATION_STAGES as readonly string[]).includes(value);
}

export function nextStages(stage: ApplicationStage): readonly ApplicationStage[] {
  return NEXT_STAGES[stage];
}

export function isClosedStage(stage: ApplicationStage): boolean {
  return NEXT_STAGES[stage].length === 0;
}

export function isValidDateString(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Today's date in India, where the students and the placement cell are. */
export function todayInIndia(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The dates a new update may carry, given what has been recorded so far (oldest first). */
export function dateLimits(
  events: readonly StageEvent[],
  stage: ApplicationStage,
  today: string,
): { min: string; max: string } {
  // An interview date can lie ahead, so it only holds back the interview itself:
  // a rejection may well arrive before the interview was due.
  const min = events
    .filter((e) => e.stage !== "interview_scheduled" || stage === "interview_completed")
    .reduce((latest, e) => (e.eventDate > latest ? e.eventDate : latest), events[0]?.eventDate ?? today);
  return { min, max: stage === "interview_scheduled" ? addDays(today, 365) : today };
}

/** Returns why an update is not allowed, or null when it is fine. */
export function stageUpdateError(
  events: readonly StageEvent[],
  stage: ApplicationStage,
  eventDate: string,
  today: string,
): string | null {
  const current = events[events.length - 1]?.stage;
  if (!current) return "This application has no history.";
  if (isClosedStage(current)) {
    return `This application is closed (${STAGE_LABELS[current]}). Undo the last update to change it.`;
  }
  if (!nextStages(current).includes(stage)) {
    return `"${STAGE_UPDATE_LABELS[stage]}" cannot follow "${STAGE_LABELS[current]}".`;
  }
  if (!isValidDateString(eventDate)) return "Enter a valid date.";
  const { min, max } = dateLimits(events, stage, today);
  if (min > max) {
    return "The interview date has not come yet. Undo it and add the right date if it moved.";
  }
  if (eventDate < min) return "The date cannot be before the previous update.";
  if (eventDate > max) {
    return stage === "interview_scheduled"
      ? "The interview date must be within the next year."
      : "The date cannot be in the future.";
  }
  return null;
}

/** The older, coarser status shown on a Career-Ops evaluation. */
export function careerStatusForStage(stage: ApplicationStage): "Applied" | "Interview" | "Offer" | "Rejected" {
  switch (stage) {
    case "interview_scheduled":
    case "interview_completed":
      return "Interview";
    case "offer_received":
      return "Offer";
    case "rejected":
      return "Rejected";
    default:
      return "Applied";
  }
}

export interface TrackedEvent extends StageEvent {
  id: string;
  note: string | null;
}

export interface TrackedApplication {
  id: string;
  scannedJobId: string | null;
  careerApplicationId: string | null;
  jobRef: string;
  jobTitle: string;
  company: string;
  applyUrl: string | null;
  currentStage: ApplicationStage;
  appliedOn: string;
  events: TrackedEvent[];
}
