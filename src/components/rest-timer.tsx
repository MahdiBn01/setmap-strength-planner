import { useEffect, useRef, useState } from "react";

import { formatClock } from "@/lib/format";
import { t } from "@/locales";

/** Short buzz and beep when the rest is over. Both are best-effort. */
function alertRestOver() {
  try {
    navigator.vibrate?.([180, 90, 180]);
  } catch {
    // Vibration is not available everywhere.
  }
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
    osc.onended = () => void ctx.close();
  } catch {
    // Sound is optional.
  }
}

interface RestTimerProps {
  endsAt: number;
  totalSeconds: number;
  onAdjust: (deltaSeconds: number) => void;
  /** Called when the rest runs out or is skipped. */
  onClose: () => void;
}

export function RestTimer({ endsAt, totalSeconds, onAdjust, onClose }: RestTimerProps) {
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  const remaining = Math.max(0, Math.ceil((endsAt - now) / 1000));

  useEffect(() => {
    if (remaining === 0 && !fired.current) {
      fired.current = true;
      alertRestOver();
      onClose();
    }
  }, [remaining, onClose]);

  const fraction = Math.min(1, remaining / Math.max(1, totalSeconds));
  const circumference = 2 * Math.PI * 20;
  const adjustButton =
    "flex h-12 min-w-12 items-center justify-center rounded-xl bg-secondary px-2 text-sm font-semibold text-foreground transition-colors active:bg-accent";

  return (
    <div
      role="timer"
      aria-label={t.rest.title}
      className="fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 mx-auto w-full max-w-md px-3 animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-primary/40 bg-card p-2.5 ps-3 shadow-2xl shadow-black/50">
        <svg viewBox="0 0 48 48" className="size-12 shrink-0 -rotate-90" aria-hidden="true">
          <circle cx="24" cy="24" r="20" fill="none" strokeWidth="4" className="stroke-secondary" />
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - fraction)}
            className="stroke-primary transition-[stroke-dashoffset] duration-300 ease-linear"
          />
        </svg>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{t.rest.title}</p>
          <p dir="ltr" className="text-right text-2xl font-bold tabular-nums leading-8">
            {formatClock(remaining)}
          </p>
        </div>
        <button
          type="button"
          dir="ltr"
          className={adjustButton}
          aria-label={t.rest.minusLabel}
          onClick={() => onAdjust(-15)}
        >
          {t.rest.minus}
        </button>
        <button
          type="button"
          dir="ltr"
          className={adjustButton}
          aria-label={t.rest.plusLabel}
          onClick={() => onAdjust(15)}
        >
          {t.rest.plus}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex h-12 items-center justify-center rounded-xl bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-opacity active:opacity-80"
        >
          {t.rest.skip}
        </button>
      </div>
    </div>
  );
}
