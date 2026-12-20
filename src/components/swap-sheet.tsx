import { BottomSheet } from "@/components/bottom-sheet";
import { EquipmentBadge, ExerciseRow } from "@/components/exercise-row";
import { getAlternatives } from "@/data/exercises";
import type { EquipmentSetting } from "@/lib/types";
import { t } from "@/locales";

interface SwapSheetProps {
  /** Exercise being replaced; null keeps the sheet closed. */
  exerciseId: string | null;
  equipment: EquipmentSetting;
  /** Exercises already in the workout, which are not offered again. */
  excludeIds: string[];
  onPick: (exerciseId: string) => void;
  onClose: () => void;
}

export function SwapSheet({ exerciseId, equipment, excludeIds, onPick, onClose }: SwapSheetProps) {
  const options = exerciseId ? getAlternatives(exerciseId, equipment, excludeIds) : [];
  return (
    <BottomSheet
      open={exerciseId !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t.session.swapTitle}
      description={t.session.swapHint}
    >
      {options.length === 0 ? (
        <p className="rounded-2xl bg-background p-5 text-center text-sm leading-7 text-muted-foreground">
          {t.session.swapEmpty}
        </p>
      ) : (
        <ul className="space-y-2">
          {options.map((option) => (
            <li key={option.id}>
              <ExerciseRow
                exercise={option}
                onClick={() => onPick(option.id)}
                className="bg-background"
                trailing={<EquipmentBadge exercise={option} />}
              />
            </li>
          ))}
        </ul>
      )}
    </BottomSheet>
  );
}
