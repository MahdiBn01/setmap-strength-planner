import { ArrowLeftRight, Check, Eye, Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { ExerciseDetailSheet } from "@/components/exercise-detail-sheet";
import { ExerciseThumb, MuscleBadge } from "@/components/exercise-row";
import { RestTimer } from "@/components/rest-timer";
import { SwapSheet } from "@/components/swap-sheet";
import { Button } from "@/components/ui/button";
import { getExercise } from "@/data/exercises";
import { faNum, formatClock } from "@/lib/format";
import { countDoneSets, countSets } from "@/lib/session";
import { actions } from "@/lib/store";
import type { EquipmentSetting, Session, SessionExercise } from "@/lib/types";
import { cn } from "@/lib/utils";
import { t } from "@/locales";

function Elapsed({ startedAt }: { startedAt: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span dir="ltr" className="tabular-nums">
      {formatClock((now - new Date(startedAt).getTime()) / 1000)}
    </span>
  );
}

interface ExerciseCardProps {
  item: SessionExercise;
  index: number;
  onSetDone: (restSeconds: number) => void;
  onPreview: () => void;
  onSwap: () => void;
}

function ExerciseCard({ item, index, onSetDone, onPreview, onSwap }: Omit<ExerciseCardProps, "restSeconds"> & { onSetDone: (restSeconds: number) => void }) {
  const exercise = getExercise(item.exerciseId);
  if (!exercise) return null;
  const field =
    "h-12 w-full min-w-0 rounded-xl border border-border bg-background text-center text-lg font-semibold tabular-nums text-foreground outline-hidden transition-colors placeholder:text-muted-foreground/50 focus:border-primary";
  const smallAction =
    "flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl text-sm font-medium text-muted-foreground transition-colors active:bg-secondary";

  return (
    <article className="rounded-2xl border border-border bg-card p-4">
      <header className="flex items-center gap-3">
        <ExerciseThumb exercise={exercise} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold">{exercise.name.fa}</h3>
          <p dir="ltr" className="truncate text-right text-xs text-muted-foreground">
            {exercise.name.en}
          </p>
        </div>
        <MuscleBadge exercise={exercise} />
        <button
          type="button"
          onClick={onPreview}
          aria-label={`${t.session.preview}: ${exercise.name.fa}`}
          className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground transition-colors active:bg-accent"
        >
          <Eye className="size-5" />
        </button>
      </header>

      <div className="mt-4 grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-x-2 gap-y-2">
        <span className="text-center text-xs text-muted-foreground">{t.session.setCol}</span>
        <span className="text-center text-xs text-muted-foreground">{t.session.weightCol}</span>
        <span className="text-center text-xs text-muted-foreground">
          {exercise.timed ? t.session.secCol : t.session.repsCol}
        </span>
        <span />
        {item.sets.map((set, setIndex) => {
          const setNumber = faNum(setIndex + 1);
          return (
            <div key={setIndex} className="contents">
              <span
                className={cn(
                  "text-center text-base font-semibold",
                  set.done ? "text-primary" : "text-muted-foreground",
                )}
              >
                {setNumber}
              </span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                placeholder="—"
                aria-label={`${t.session.weightLabel} ${setNumber}، ${exercise.name.fa}`}
                value={set.weight}
                onChange={(e) => actions.updateSet(index, setIndex, { weight: e.target.value })}
                className={cn(field, set.done && "border-primary/40 text-primary")}
              />
              <input
                type="number"
                inputMode="numeric"
                min={0}
                placeholder={String(item.targetReps)}
                aria-label={`${t.session.repsLabel} ${setNumber}، ${exercise.name.fa}`}
                value={set.reps}
                onChange={(e) => actions.updateSet(index, setIndex, { reps: e.target.value })}
                className={cn(field, set.done && "border-primary/40 text-primary")}
              />
              <button
                type="button"
                aria-pressed={set.done}
                aria-label={`${set.done ? t.session.unmarkDone : t.session.markDone} ${setNumber}، ${exercise.name.fa}`}
                onClick={() => {
                  const done = !set.done;
                  actions.updateSet(index, setIndex, {
                    done,
                    ...(done && set.reps === "" ? { reps: String(item.targetReps) } : {}),
                  });
                  if (done) onSetDone();
                }}
                className={cn(
                  "flex size-12 items-center justify-center rounded-xl border transition-all active:scale-95",
                  set.done
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary text-muted-foreground",
                )}
              >
                <Check className="size-6" strokeWidth={3} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-1 border-t border-border pt-2">
        <button type="button" onClick={() => actions.addSet(index)} className={smallAction}>
          <Plus className="size-4" />
          {t.session.addSet}
        </button>
        {item.sets.length > 1 && (
          <button
            type="button"
            onClick={() => actions.removeSet(index)}
            aria-label={`${t.session.removeSet}، ${exercise.name.fa}`}
            className={cn(smallAction, "max-w-12")}
          >
            <Minus className="size-4" />
          </button>
        )}
        <button type="button" onClick={onSwap} className={cn(smallAction, "text-primary")}>
          <ArrowLeftRight className="size-4" />
          {t.session.swap}
        </button>
      </div>
    </article>
  );
}

export function ActiveWorkout({
  session,
  equipment,
}: {
  session: Session;
  equipment: EquipmentSetting;
}) {
  const [rest, setRest] = useState<{ endsAt: number; total: number } | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [swapIndex, setSwapIndex] = useState<number | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const total = countSets(session);
  const done = countDoneSets(session);
  const closeRest = useCallback(() => setRest(null), []);
  const swapping = swapIndex === null ? undefined : session.exercises[swapIndex];

  return (
    <div className={cn("space-y-4", rest && "pb-20")}>
      <header className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-medium text-primary">
              <span className="size-2 animate-pulse rounded-full bg-primary" />
              {t.session.inProgress}
            </p>
            <h1 className="mt-1 truncate text-xl font-bold">{t.dayKinds[session.kind]}</h1>
          </div>
          <p className="shrink-0 text-2xl font-bold">
            <Elapsed startedAt={session.startedAt} />
          </p>
        </div>
        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-secondary"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-label={t.session.setsDone}
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${total === 0 ? 0 : (done / total) * 100}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {faNum(done)} {t.plan.of} {faNum(total)} {t.session.setsDone}
        </p>
      </header>

      {session.exercises.map((item, index) => (
        <ExerciseCard
          key={`${index}-${item.exerciseId}`}
          item={item}
          index={index}
          onSetDone={(restSeconds) =>
            setRest({ endsAt: Date.now() + restSeconds * 1000, total: restSeconds })
          }
          onPreview={() => setPreviewId(item.exerciseId)}
          onSwap={() => setSwapIndex(index)}
        />
      ))}

      <div className="space-y-2 pt-2">
        <Button
          type="button"
          disabled={done === 0}
          onClick={() => {
            if (actions.finishSession()) toast.success(t.session.finishedToast);
          }}
          className="h-14 w-full rounded-2xl text-base font-bold"
        >
          {t.session.finish}
        </Button>
        {done === 0 && (
          <p className="text-center text-xs text-muted-foreground">{t.session.finishHint}</p>
        )}
        <Button
          type="button"
          variant="ghost"
          onClick={() => setConfirmDiscard(true)}
          className="h-12 w-full rounded-2xl text-base text-muted-foreground"
        >
          {t.session.discard}
        </Button>
      </div>

      {rest && (
        <RestTimer
          endsAt={rest.endsAt}
          totalSeconds={rest.total}
          onClose={closeRest}
          onAdjust={(delta) =>
            setRest((r) =>
              r ? { endsAt: r.endsAt + delta * 1000, total: Math.max(15, r.total + delta) } : r,
            )
          }
        />
      )}

      <ExerciseDetailSheet exerciseId={previewId} onClose={() => setPreviewId(null)} />
      <SwapSheet
        exerciseId={swapping?.exerciseId ?? null}
        equipment={equipment}
        excludeIds={session.exercises.map((e) => e.exerciseId)}
        onClose={() => setSwapIndex(null)}
        onPick={(id) => {
          if (swapIndex !== null) actions.swapExercise(swapIndex, id);
          setSwapIndex(null);
        }}
      />
      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title={t.session.discardTitle}
        text={t.session.discardText}
        confirmLabel={t.session.discardConfirm}
        cancelLabel={t.session.keepGoing}
        onConfirm={() => actions.discardSession()}
      />
    </div>
  );
}
