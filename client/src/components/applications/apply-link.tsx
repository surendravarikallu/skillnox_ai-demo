import { createContext, forwardRef, useContext, useMemo, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { TrackedApplication } from "@shared/applicationTracking";

export const APPLICATIONS_KEY = ["/api/job-applications"] as const;

/** Refreshes everything that shows an application's stage. */
export function refreshApplications() {
  queryClient.invalidateQueries({ queryKey: APPLICATIONS_KEY });
  queryClient.invalidateQueries({ queryKey: ["/api/career-ops/applications"] });
}

export interface ApplyTarget {
  url: string;
  title: string;
  company: string;
  scannedJobId?: string | null;
  careerApplicationId?: string | null;
}

interface ApplyTracking {
  findTracked: (target: Partial<ApplyTarget>) => TrackedApplication | undefined;
  confirmApply: (target: ApplyTarget) => void;
}

const ApplyTrackingContext = createContext<ApplyTracking | null>(null);

export function useApplyTracking(): ApplyTracking {
  const value = useContext(ApplyTrackingContext);
  if (!value) throw new Error("useApplyTracking must be used inside ApplyTrackingProvider");
  return value;
}

export function ApplyTrackingProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [target, setTarget] = useState<ApplyTarget | null>(null);
  const [open, setOpen] = useState(false);
  const { data: tracked } = useQuery<TrackedApplication[]>({ queryKey: APPLICATIONS_KEY });

  const markApplied = useMutation({
    mutationFn: async (job: ApplyTarget) => {
      const body = job.careerApplicationId
        ? { careerApplicationId: job.careerApplicationId }
        : job.scannedJobId
          ? { scannedJobId: job.scannedJobId }
          : { url: job.url, title: job.title.slice(0, 300), company: job.company.slice(0, 200) };
      const res = await apiRequest("POST", "/api/job-applications", body);
      return (await res.json()) as TrackedApplication;
    },
    onSuccess: (application) => {
      refreshApplications();
      setOpen(false);
      toast({
        title: "Marked as applied",
        description: `${application.jobTitle} at ${application.company} is on your dashboard. Add each update there.`,
      });
    },
    onError: (error: Error) => {
      toast({ title: "Not saved", description: error.message, variant: "destructive" });
    },
  });

  const value = useMemo<ApplyTracking>(() => {
    const findTracked: ApplyTracking["findTracked"] = (job) =>
      tracked?.find(
        (t) =>
          (job.careerApplicationId && t.careerApplicationId === job.careerApplicationId) ||
          (job.scannedJobId && t.scannedJobId === job.scannedJobId) ||
          (job.url && t.applyUrl === job.url),
      );
    return {
      findTracked,
      confirmApply: (job) => {
        if (findTracked(job)) return;
        setTarget(job);
        setOpen(true);
      },
    };
  }, [tracked]);

  return (
    <ApplyTrackingContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={(next) => !markApplied.isPending && setOpen(next)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold pr-6">Are you applying for this job right now?</DialogTitle>
            <DialogDescription>
              The application page opened in a new tab. Choose yes to record it as applied and follow its progress on your dashboard.
            </DialogDescription>
          </DialogHeader>
          {target && (
            <div className="rounded-xl border border-border bg-muted/40 p-4 min-w-0">
              <p className="font-semibold text-foreground break-words">{target.title}</p>
              <p className="text-sm text-muted-foreground break-words">{target.company}</p>
            </div>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" className="h-10" disabled={markApplied.isPending} onClick={() => setOpen(false)}>
              No, not now
            </Button>
            <Button className="h-10" disabled={!target || markApplied.isPending} onClick={() => target && markApplied.mutate(target)}>
              {markApplied.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Yes, mark as applied
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </ApplyTrackingContext.Provider>
  );
}

interface ApplyLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "rel"> {
  job: ApplyTarget;
}

/** Opens the employer's page in a new tab and asks whether the student is applying. */
export const ApplyLink = forwardRef<HTMLAnchorElement, ApplyLinkProps>(({ job, onClick, onAuxClick, ...props }, ref) => {
  const { confirmApply } = useApplyTracking();
  return (
    <a
      {...props}
      ref={ref}
      href={job.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        confirmApply(job);
      }}
      onAuxClick={(event) => {
        onAuxClick?.(event);
        if (event.button === 1) confirmApply(job); // middle click also opens the page
      }}
    />
  );
});
ApplyLink.displayName = "ApplyLink";
