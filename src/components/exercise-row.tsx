import type { ReactNode } from "react";

import { MuscleFigure } from "@/components/muscle-figure";
import { t } from "@/locales";
import type { Exercise } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ExerciseThumb({ exercise, className }: { exercise: Exercise; className?: string }) {
  return (
    <div
      className={cn(
        "flex size-14 shrink-0 items-center justify-center rounded-2xl bg-background p-1.5",
        className,
      )}
    >
      <MuscleFigure muscle={exercise.muscle} />
    </div>
  );
}

export function MuscleBadge({ exercise }: { exercise: Exercise }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
      {t.muscles[exercise.muscle]}
    </span>
  );
}

export function EquipmentBadge({ exercise }: { exercise: Exercise }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">
      {t.equipmentTypes[exercise.equipment]}
    </span>
  );
}

interface ExerciseRowProps {
  exercise: Exercise;
  onClick?: () => void;
  trailing?: ReactNode;
  className?: string;
}

/** One exercise as a tappable row: illustration, Persian name, English subtitle. */
export function ExerciseRow({ exercise, onClick, trailing, className }: ExerciseRowProps) {
  const body = (
    <>
      <ExerciseThumb exercise={exercise} />
      <span className="min-w-0 flex-1 text-right">
        <span className="block truncate text-base font-semibold text-foreground">
          {exercise.name.fa}
        </span>
        <span dir="ltr" className="block truncate text-right text-xs text-muted-foreground">
          {exercise.name.en}
        </span>
      </span>
      {trailing}
    </>
  );
  const classes = cn(
    "flex min-h-[4.5rem] w-full items-center gap-3 rounded-2xl border border-border bg-card p-2.5 pe-3.5",
    className,
  );
  if (!onClick) return <div className={classes}>{body}</div>;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(classes, "transition-colors active:bg-secondary")}
    >
      {body}
    </button>
  );
}
