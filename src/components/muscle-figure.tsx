import type { Muscle } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Built-in body illustration with the worked muscle group highlighted. Drawn in
 * code, so it never fails to load and works offline.
 */
export function MuscleFigure({ muscle, className }: { muscle: Muscle; className?: string }) {
  const on = (m: Muscle) => (m === muscle ? "fill-primary" : "fill-accent");
  const backView = muscle === "back";
  return (
    <svg viewBox="0 0 120 160" className={cn("h-full w-auto", className)} aria-hidden="true">
      <circle cx="60" cy="18" r="11" className="fill-accent" />
      <rect x="55" y="28" width="10" height="8" rx="3" className="fill-accent" />
      <ellipse cx="37" cy="45" rx="9" ry="8" className={on("shoulders")} />
      <ellipse cx="83" cy="45" rx="9" ry="8" className={on("shoulders")} />
      {backView ? (
        <>
          <path d="M44 38 H76 L80 52 L70 80 H50 L40 52 Z" className="fill-primary" />
          <rect x="50" y="82" width="20" height="8" rx="3" className="fill-accent" />
        </>
      ) : (
        <>
          <rect x="44" y="38" width="15" height="17" rx="6" className={on("chest")} />
          <rect x="61" y="38" width="15" height="17" rx="6" className={on("chest")} />
          <rect x="48" y="58" width="24" height="32" rx="7" className={on("core")} />
        </>
      )}
      <rect x="27" y="53" width="10" height="26" rx="5" className={on("arms")} />
      <rect x="83" y="53" width="10" height="26" rx="5" className={on("arms")} />
      <rect x="24" y="81" width="9" height="24" rx="4.5" className={on("arms")} />
      <rect x="87" y="81" width="9" height="24" rx="4.5" className={on("arms")} />
      <rect x="45" y="93" width="13" height="32" rx="6" className={on("legs")} />
      <rect x="62" y="93" width="13" height="32" rx="6" className={on("legs")} />
      <rect x="46" y="128" width="11" height="26" rx="5" className={on("legs")} />
      <rect x="63" y="128" width="11" height="26" rx="5" className={on("legs")} />
    </svg>
  );
}
