import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { resetDemo } from "./backend";
import { installSampleDevices } from "./devices";

const link = "w-full rounded-md px-2 py-1.5 text-left font-medium text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** The only visible addition to the real screens: says that this is a demo and how to get in. */
export default function DemoBar() {
  const [path] = useLocation();
  const { isAuthenticated } = useAuth();
  const inRoom = /^\/interview\/[^/]+\/room$/.test(path);
  const [choice, setChoice] = useState<{ path: string; open: boolean } | null>(null);
  const open = choice?.path === path ? choice.open : path === "/login" && !isAuthenticated;

  const [sampleDevices, setSampleDevices] = useState(false);
  const skipChecks = () => {
    installSampleDevices();
    setSampleDevices(true);
  };

  const signIn = async () => {
    await fetch("/api/auth/login", { method: "POST", body: JSON.stringify({ identifier: "demo", password: "demo" }) });
    window.location.href = "/";
  };
  const restart = () => {
    resetDemo();
    window.location.href = "/";
  };

  return (
    <aside aria-label="Demo menu" className="fixed bottom-3 right-3 z-[60] flex flex-col items-end text-sm print:hidden">
      {open && (
        <div id="demo-menu" className="mb-2 w-72 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl">
          <p className="px-2 pb-2 text-muted-foreground">
            {inRoom
              ? "Speak your answer. If you submit without speaking, the demo fills in a sample answer. Your camera and screen are not recorded."
              : "Sample data only. A scripted interviewer stands in for the AI, and your progress stays in this browser."}
            {!isAuthenticated && <> Sign in with <b>demo</b> / <b>demo</b>.</>}
          </p>
          {!isAuthenticated && <button type="button" className={link} onClick={signIn}>Sign in as the demo student</button>}
          {inRoom && (sampleDevices
            ? <p role="status" className="px-2 py-1.5 font-medium">Sample devices are on. Press each check to pass it.</p>
            : <button type="button" className={link} onClick={skipChecks}>Use a sample microphone, camera and screen</button>)}
          <button type="button" className={link} onClick={() => (window.location.href = "/shared/report/demo-report")}>Open a shared report</button>
          <button type="button" className={link} onClick={restart}>Start the demo again</button>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="demo-menu"
        onClick={() => setChoice({ path, open: !open })}
        className="rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Demo
      </button>
    </aside>
  );
}
