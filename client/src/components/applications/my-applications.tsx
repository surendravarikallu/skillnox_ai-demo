import { useId, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Briefcase, ExternalLink, Loader2, Plus, Trash2, Undo2 } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  STAGE_UPDATE_LABELS, dateLimits, isClosedStage, nextStages, stageUpdateError, todayInIndia,
  type ApplicationStage, type TrackedApplication,
} from "@shared/applicationTracking";
import { ApplicationTimeline, StageBadge, formatStageDate } from "./application-timeline";
import { APPLICATIONS_KEY, refreshApplications } from "./apply-link";

const INITIAL_COUNT = 4;

const FILTERS = [
  { id: "all", label: "All", match: () => true },
  { id: "open", label: "In progress", match: (a: TrackedApplication) => !isClosedStage(a.currentStage) },
  { id: "placed", label: "Placed", match: (a: TrackedApplication) => a.currentStage === "offer_received" },
  { id: "rejected", label: "Rejected", match: (a: TrackedApplication) => a.currentStage === "rejected" },
] as const;

const NOTE_HINTS: Partial<Record<ApplicationStage, string>> = {
  interview_scheduled: "For example: technical round, 10:30 am",
  interview_completed: "For example: technical round",
  offer_received: "For example: joining date",
};

function UpdateForm({ application, onDone }: { application: TrackedApplication; onDone: () => void }) {
  const { toast } = useToast();
  const id = useId();
  const today = todayInIndia();
  const options = nextStages(application.currentStage);
  const [stage, setStage] = useState<ApplicationStage>(options[0]);
  const [eventDate, setEventDate] = useState(today);
  const [note, setNote] = useState("");
  const [showError, setShowError] = useState(false);
  const limits = dateLimits(application.events, stage, today);
  const problem = stageUpdateError(application.events, stage, eventDate, today);

  const save = useMutation({
    mutationFn: () =>
      apiRequest("POST", `/api/job-applications/${application.id}/updates`, { stage, eventDate, note: note.trim() || undefined }),
    onSuccess: () => {
      refreshApplications();
      toast({ title: "Update saved", description: `${application.company}: ${STAGE_UPDATE_LABELS[stage]}` });
      onDone();
    },
    onError: (error: Error) => toast({ title: "Update not saved", description: error.message, variant: "destructive" }),
  });

  return (
    <form
      className="space-y-3 rounded-xl border border-border bg-muted/30 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (problem) return setShowError(true);
        save.mutate();
      }}
      noValidate
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-stage`}>What happened?</Label>
          <select
            id={`${id}-stage`}
            value={stage}
            autoFocus
            onChange={(event) => setStage(event.target.value as ApplicationStage)}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {options.map((option) => (
              <option key={option} value={option}>{STAGE_UPDATE_LABELS[option]}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-date`}>{stage === "interview_scheduled" ? "Interview date" : "Date"}</Label>
          <Input
            id={`${id}-date`}
            type="date"
            className="h-10"
            value={eventDate}
            min={limits.min}
            max={limits.max}
            aria-invalid={showError && Boolean(problem)}
            aria-describedby={showError && problem ? `${id}-error` : undefined}
            onChange={(event) => setEventDate(event.target.value)}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-note`}>Note (optional)</Label>
        <Input
          id={`${id}-note`}
          className="h-10"
          value={note}
          maxLength={200}
          placeholder={NOTE_HINTS[stage]}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
      {showError && problem && (
        <p id={`${id}-error`} role="alert" className="text-sm text-rose-700 dark:text-rose-400">{problem}</p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" className="h-10" onClick={onDone} disabled={save.isPending}>Cancel</Button>
        <Button type="submit" className="h-10" disabled={save.isPending}>
          {save.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
          Save update
        </Button>
      </div>
    </form>
  );
}

function ApplicationCard({ application }: { application: TrackedApplication }) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const closed = isClosedStage(application.currentStage);
  const lastEvent = application.events[application.events.length - 1];

  const undo = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/job-applications/${application.id}/updates/${lastEvent.id}`),
    onSuccess: () => {
      refreshApplications();
      toast({ title: "Last update removed", description: STAGE_UPDATE_LABELS[lastEvent.stage] });
    },
    onError: (error: Error) => {
      refreshApplications();
      toast({ title: "Could not undo", description: error.message, variant: "destructive" });
    },
  });
  const remove = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/job-applications/${application.id}`),
    onSuccess: () => {
      refreshApplications();
      toast({ title: "Application removed", description: `${application.jobTitle} at ${application.company}` });
    },
    onError: (error: Error) => toast({ title: "Could not remove", description: error.message, variant: "destructive" }),
  });

  return (
    <li className="space-y-4 rounded-2xl border border-border bg-background/40 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-heading text-base font-bold text-foreground break-words">{application.jobTitle}</h3>
          <p className="text-sm text-muted-foreground break-words">{application.company}</p>
        </div>
        <StageBadge stage={application.currentStage} className="shrink-0" />
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">Job ID</dt>
          <dd className="font-medium break-all">{application.jobRef}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Applied on</dt>
          <dd className="font-medium tabular-nums">{formatStageDate(application.appliedOn)}</dd>
        </div>
        <div className="col-span-2 min-w-0 sm:col-span-1">
          <dt className="text-xs text-muted-foreground">Application link</dt>
          <dd>
            {application.applyUrl ? (
              <a
                href={application.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-1 font-medium text-primary hover:underline"
              >
                <span className="truncate">{new URL(application.applyUrl).hostname.replace(/^www\./, "")}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-muted-foreground">Not available</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="border-t border-border pt-4">
        <ApplicationTimeline events={application.events} label={`Progress at ${application.company}`} />
      </div>

      {editing && !closed ? (
        <UpdateForm application={application} onDone={() => setEditing(false)} />
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {!closed && (
            <Button size="sm" className="h-9" onClick={() => setEditing(true)}>
              <Plus className="mr-1 h-4 w-4" />
              Add update
            </Button>
          )}
          {application.events.length > 1 && (
            <Button size="sm" variant="outline" className="h-9" disabled={undo.isPending} onClick={() => undo.mutate()}>
              {undo.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Undo2 className="mr-1 h-4 w-4" />}
              Undo last update
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto h-9 text-muted-foreground"
            onClick={() => setConfirmRemove(true)}
            aria-label={`Remove ${application.jobTitle} at ${application.company}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}

      <AlertDialog open={confirmRemove} onOpenChange={setConfirmRemove}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this application?</AlertDialogTitle>
            <AlertDialogDescription>
              {application.jobTitle} at {application.company} and its recorded updates will be deleted. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={() => remove.mutate()}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}

export function MyApplications() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [showAll, setShowAll] = useState(false);
  const { data, isLoading, isError, refetch } = useQuery<TrackedApplication[]>({ queryKey: APPLICATIONS_KEY });

  const applications = data ?? [];
  const matching = applications.filter(FILTERS.find((f) => f.id === filter)!.match);
  const visible = showAll ? matching : matching.slice(0, INITIAL_COUNT);

  return (
    <Card id="applications" className="scroll-mt-20 gap-0 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold tracking-tight">My applications</h2>
          <p className="text-sm text-muted-foreground">Add each update yourself when you hear from the company.</p>
        </div>
        {applications.length > 0 && (
          <div role="group" aria-label="Filter applications" className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <Button
                key={f.id}
                size="sm"
                variant={filter === f.id ? "default" : "outline"}
                aria-pressed={filter === f.id}
                className="h-9"
                onClick={() => { setFilter(f.id); setShowAll(false); }}
              >
                {f.label}
                <span className="ml-1.5 tabular-nums">{applications.filter(f.match).length}</span>
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="pt-5">
        {isLoading ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <Skeleton className="h-52 rounded-2xl" />
            <Skeleton className="h-52 rounded-2xl" />
          </div>
        ) : isError ? (
          <div className="space-y-3 py-8 text-center">
            <p className="text-sm text-muted-foreground">Your applications could not be loaded.</p>
            <Button variant="outline" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : applications.length === 0 ? (
          <div className="space-y-3 py-8 text-center">
            <Briefcase className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
            <p className="font-semibold">No applications yet</p>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Open a job in Career-Ops and select Apply. Confirm that you are applying and it will appear here.
            </p>
            <Button asChild><Link href="/career-ops">Find jobs</Link></Button>
          </div>
        ) : matching.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No applications in this group.</p>
        ) : (
          <>
            <ul className="grid items-start gap-4 xl:grid-cols-2">
              {visible.map((application) => <ApplicationCard key={application.id} application={application} />)}
            </ul>
            {matching.length > INITIAL_COUNT && (
              <div className="pt-4 text-center">
                <Button variant="outline" onClick={() => setShowAll((v) => !v)}>
                  {showAll ? "Show fewer" : `Show all ${matching.length}`}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
