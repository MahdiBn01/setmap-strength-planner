import { useState } from "react";

import { BottomSheet } from "@/components/bottom-sheet";
import { EquipmentBadge, ExerciseRow, MuscleBadge } from "@/components/exercise-row";
import { MuscleFigure } from "@/components/muscle-figure";
import { getAlternatives, getExercise } from "@/data/exercises";
import { faNum } from "@/lib/format";
import type { EquipmentSetting } from "@/lib/types";
import { t } from "@/locales";

interface ExerciseDetailSheetProps {
  exerciseId: string | null;
  onClose: () => void;
  /** Opens another exercise from the alternatives list. Hidden when omitted. */
  onNavigate?: (exerciseId: string) => void;
  equipment?: EquipmentSetting;
}

export function ExerciseDetailSheet({
  exerciseId,
  onClose,
  onNavigate,
  equipment = "gym",
}: ExerciseDetailSheetProps) {
  // Keep showing the last exercise while the sheet slides shut.
  const [shownId, setShownId] = useState(exerciseId);
  if (exerciseId && exerciseId !== shownId) setShownId(exerciseId);
  const exercise = shownId ? getExercise(shownId) : undefined;
  const alternatives = exercise && onNavigate ? getAlternatives(exercise.id, equipment) : [];

  return (
    <BottomSheet
      open={exerciseId !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={exercise?.name.fa ?? ""}
      {...(exercise ? { description: exercise.name.en } : {})}
    >
      {exercise && (
        <div className="space-y-5">
          <div className="flex h-48 items-center justify-center rounded-2xl bg-linear-to-b from-primary/15 to-background p-4">
            <MuscleFigure muscle={exercise.muscle} />
          </div>
          <div className="flex flex-wrap gap-2">
            <MuscleBadge exercise={exercise} />
            <EquipmentBadge exercise={exercise} />
          </div>
          <section>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">{t.library.howTo}</h3>
            <ol className="space-y-2.5">
              {exercise.tips.fa.map((tip, i) => (
                <li key={tip} className="flex items-start gap-3 text-[0.95rem] leading-7">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                    {faNum(i + 1)}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ol>
          </section>
          {alternatives.length > 0 && onNavigate && (
            <section>
              <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
                {t.library.alternatives}
              </h3>
              <ul className="space-y-2">
                {alternatives.map((alt) => (
                  <li key={alt.id}>
                    <ExerciseRow
                      exercise={alt}
                      onClick={() => onNavigate(alt.id)}
                      className="bg-background"
                      trailing={<EquipmentBadge exercise={alt} />}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </BottomSheet>
  );
}
