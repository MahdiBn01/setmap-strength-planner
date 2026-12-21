import { useEffect, useState } from "react";

import { SetmapLogo } from "@/components/setmap-logo";
import { t } from "@/locales";

/**
 * Full-screen splash shown once per browser session on first paint.
 * Fades out after 1.5s, then unmounts so it never intercepts taps.
 */
export function SplashScreen() {
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(() => {
    try {
      return window.sessionStorage.getItem("setmap:splash") === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (gone) return;
    const fadeId = window.setTimeout(() => setFading(true), 1500);
    const doneId = window.setTimeout(() => {
      setGone(true);
      try {
        window.sessionStorage.setItem("setmap:splash", "1");
      } catch {
        // Storage blocked: the splash just shows again next reload.
      }
    }, 2100);
    return () => {
      window.clearTimeout(fadeId);
      window.clearTimeout(doneId);
    };
  }, [gone]);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-background transition-opacity duration-500 ${
        fading ? "opacity-0" : "opacity-100"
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
