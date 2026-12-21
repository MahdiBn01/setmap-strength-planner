import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarPlus, CircleCheck, Moon, Play } from "lucide-react";

import { ActiveWorkout } from "@/components/active-workout";
import { PageHeader, PageSkeleton } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getExercise } from "@/data/exercises";
import { dateKey, faNum, persianWeekday } from "@/lib/format";
import { actions, useAppState, useHydrated } from "@/lib/store";
import type { PlanDay } from "@/lib/types";
import { cn } from "@/lib/utils";
import { t } from "@/locales";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: t.meta.homeTitle },
      { name: "description", content: t.meta.homeDescription },
      { property: "og:title", content: t.meta.homeTitle },
      { property: "og:description", content: t.meta.homeDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function DayCard({ day, today }: { day: PlanDay; today: boolean }) {
  return (
    <article
      className={cn(
        "rounded-2xl border bg-card p-4",
        today ? "border-primary/50" : "border-border",
      )}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{t.weekdays[day.weekday]}</p>
          <h3 className="mt-0.5 truncate text-lg font-bold">{t.dayKinds[day.kind]}</h3>
        </div>
        {today ? (
          <span className="shrink-0 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
            {t.workout.todayBadge}
          </span>
        ) : (
          <span className="shrink-0 text-xs text-muted-foreground">
            {faNum(day.exercises.length)} {t.common.exercises}
          </span>
        )}
      </header>

      {today && (
        <ul className="mt-4 space-y-2.5">
          {day.exercises.map((item) => {
            const exercise = getExercise(item.exerciseId);
            if (!exercise) return null;
            return (
              <li key={item.exerciseId} className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate text-[0.95rem]">{exercise.name.fa}</span>
                <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                  {faNum(item.sets)} × {faNum(item.reps)}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <Button
        type="button"
        variant={today ? "default" : "secondary"}
        onClick={() => actions.startSession(day.id)}
        className={cn("mt-4 w-full rounded-2xl text-base font-bold", today ? "h-14" : "h-12")}
      >
        <Play className="size-5" />
        {t.workout.start}
      </Button>
    </article>
  );
}

function Notice({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Moon;
  title: string;
  text: string;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
        <Icon className="size-7" />
      </span>
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{text}</p>
    </section>
  );
}

function Index() {
  const hydrated = useHydrated();
  const { plan, session, logs } = useAppState();

  if (!hydrated) {
    return (
      <main className="px-4 pt-6">
        <PageSkeleton />
      </main>
    );
  }

  if (session) {
    return (
      <main className="px-4 pt-6">
        <ActiveWorkout session={session} equipment={plan?.profile.equipment ?? "gym"} />
      </main>
    );
  }

  if (!plan) {
    return (
      <main className="px-4 pt-6">
        <PageHeader title={t.appName} subtitle={t.tagline} />
        <section className="rounded-2xl border border-border bg-card p-5 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
            <CalendarPlus className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold">{t.workout.noPlanTitle}</h2>
          <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{t.workout.noPlanText}</p>
          <Button asChild className="mt-5 h-14 w-full rounded-2xl text-base font-bold">
            <Link to="/plan">{t.workout.buildPlan}</Link>
          </Button>
        </section>
      </main>
    );
  }

  const now = new Date();
  const todayIndex = persianWeekday(now);
  const todayDay = plan.days.find((d) => d.weekday === todayIndex);
  const doneToday = logs.some((l) => dateKey(new Date(l.finishedAt)) === dateKey(now));
  const showToday = todayDay && !doneToday;
  const others = plan.days.filter((d) => !(showToday && d.id === todayDay.id));

  return (
    <main className="px-4 pt-6">
      <PageHeader title={t.workout.greeting} subtitle={t.weekdays[todayIndex]} />

      <section aria-labelledby="today-title">
        <h2 id="today-title" className="mb-3 text-sm font-semibold text-muted-foreground">
          {t.workout.today}
        </h2>
        {doneToday ? (
          <Notice
            icon={CircleCheck}
            title={t.workout.doneTodayTitle}
            text={t.workout.doneTodayText}
          />
        ) : todayDay ? (
          <DayCard day={todayDay} today />
        ) : (
          <Notice icon={Moon} title={t.workout.restDayTitle} text={t.workout.restDayText} />
        )}
      </section>

      {others.length > 0 && (
        <section aria-labelledby="week-title" className="mt-7">
          <h2 id="week-title" className="mb-3 text-sm font-semibold text-muted-foreground">
            {t.workout.thisWeek}
          </h2>
          <div className="space-y-3">
            {others.map((day) => (
              <DayCard key={day.id} day={day} today={false} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
