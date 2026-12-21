import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ExerciseDetailSheet } from "@/components/exercise-detail-sheet";
import { ExerciseRow } from "@/components/exercise-row";
import { PageHeader, PageSkeleton } from "@/components/page-header";
import { PlanWizard } from "@/components/plan-wizard";
import { Button } from "@/components/ui/button";
import { getExercise } from "@/data/exercises";
import { faNum } from "@/lib/format";
import { actions, useAppState, useHydrated } from "@/lib/store";
import type { Profile } from "@/lib/types";
import { t } from "@/locales";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: t.meta.planTitle },
      { name: "description", content: t.meta.planDescription },
      { property: "og:title", content: t.meta.planTitle },
      { property: "og:description", content: t.meta.planDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const hydrated = useHydrated();
  const { plan } = useAppState();
  const [editing, setEditing] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const submit = (profile: Profile) => {
    actions.createPlan(profile);
    setEditing(false);
    toast.success(t.plan.created);
  };

  if (!hydrated) {
    return (
      <main className="px-4 pt-6">
        <PageSkeleton />
      </main>
    );
  }

  if (!plan || editing) {
    return (
      <main className="px-4 pt-6">
        <PageHeader title={t.plan.title} subtitle={t.plan.setupTitle} />
        <PlanWizard
          initial={plan?.profile}
          onSubmit={submit}
          onCancel={plan ? () => setEditing(false) : undefined}
        />
      </main>
    );
  }

  const { profile } = plan;
  const chip = "rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground";

  return (
    <main className="px-4 pt-6">
      <PageHeader title={t.plan.title} subtitle={t.plan.yourPlan} />

      <div className="mb-5 flex flex-wrap gap-2">
        <span className={chip}>{t.goals[profile.goal].label}</span>
        <span className={chip}>
          {faNum(profile.daysPerWeek)} {t.plan.daysPerWeek}
        </span>
        <span className={chip}>
          {faNum(profile.duration)} {t.common.minutes}
        </span>
        <span className={chip}>{t.equipmentSettings[profile.equipment].label}</span>
      </div>

      <div className="space-y-4">
        {plan.days.map((day) => (
          <section key={day.id} className="rounded-2xl border border-border bg-card p-4">
            <header className="mb-3 flex items-center justify-between gap-3">
              <h2 className="min-w-0 truncate text-lg font-bold">{t.dayKinds[day.kind]}</h2>
              <span className="shrink-0 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
                {t.weekdays[day.weekday]}
              </span>
            </header>
            <ul className="space-y-2">
              {day.exercises.map((item) => {
                const exercise = getExercise(item.exerciseId);
                if (!exercise) return null;
                return (
                  <li key={item.exerciseId}>
                    <ExerciseRow
                      exercise={exercise}
                      onClick={() => setPreviewId(exercise.id)}
                      className="bg-background"
                      trailing={
                        <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                          {faNum(item.sets)} × {faNum(item.reps)}
                        </span>
                      }
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <Button
        type="button"
        variant="secondary"
        onClick={() => setEditing(true)}
        className="mt-5 h-14 w-full rounded-2xl text-base font-semibold"
      >
        <RefreshCw className="size-5" />
        {t.plan.rebuild}
      </Button>

      <ExerciseDetailSheet exerciseId={previewId} onClose={() => setPreviewId(null)} />
    </main>
  );
}
