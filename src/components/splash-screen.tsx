import { useEffect, useState } from "react";

import { SetmapLogo } from "@/components/setmap-logo";
import { useHydrated } from "@/lib/store";
import { t } from "@/locales";

type Phase = "waiting" | "show" | "fade" | "gone";

const FADE_MS = 1500;
const UNMOUNT_MS = 2100;

/**
 * Full-screen splash shown once per browser session on first paint.
 * Renders nothing on the server and before hydration, so it can never break
 * SSR or hydration. Timers are cleaned up on unmount (StrictMode-safe), the
 * splash fades out after 1.5s and is fully removed shortly after.
 */
export function SplashScreen() {
  const hydrated = useHydrated();
  const [phase, setPhase] = useState<Phase>("waiting");

  useEffect(() => {
    if (!hydrated) return;
    let seenThisSession = false;
    try {
      seenThisSession = window.sessionStorage.getItem("setmap:splash") === "1";
    } catch {
      // Storage blocked: show the splash anyway.
    }
    if (seenThisSession) {
      setPhase("gone");
      return;
    }
    setPhase("show");
    const fadeId = window.setTimeout(() => setPhase("fade"), FADE_MS);
    const doneId = window.setTimeout(() => {
      setPhase("gone");
      try {
        window.sessionStorage.setItem("setmap:splash", "1");
      } catch {
        // Storage blocked: the splash just shows again next reload.
      }
    }, UNMOUNT_MS);
    return () => {
      window.clearTimeout(fadeId);
      window.clearTimeout(doneId);
    };
  }, [hydrated]);

  if (phase === "waiting" || phase === "gone") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-background transition-opacity duration-500 ${
        phase === "fade" ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="animate-in zoom-in-90 fade-in duration-500">
        <SetmapLogo className="size-28 rounded-[1.75rem] shadow-2xl shadow-primary/20" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">{t.appName}</h1>
      <div
        role="progressbar"
        aria-label={t.common.loading}
        className="h-1.5 w-40 overflow-hidden rounded-full bg-secondary"
      >
        <div className="h-full w-full origin-right animate-splash-load rounded-full bg-primary" />
      </div>
    </div>
  );
}
