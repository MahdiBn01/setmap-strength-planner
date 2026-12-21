import { createFileRoute } from "@tanstack/react-router";
import { Dumbbell, Flame, ListChecks, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { BottomSheet } from "@/components/bottom-sheet";
import { OnboardingWizard } from "@/components/onboarding-wizard";
import { PageHeader, PageSkeleton } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { faNum, formatDate } from "@/lib/format";
import { onboardingActions, useOnboarding } from "@/lib/onboarding";
import { countDoneSets, currentStreak } from "@/lib/session";
import { actions, useAppState, useHydrated } from "@/lib/store";
import { t } from "@/locales";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: t.meta.profileTitle },
      { name: "description", content: t.meta.profileDescription },
      { property: "og:title", content: t.meta.profileTitle },
      { property: "og:description", content: t.meta.profileDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Stat({ icon: Icon, value, label }: { icon: typeof Flame; value: number; label: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3 text-center">
      <Icon className="mx-auto size-5 text-primary" />
      <p className="mt-2 text-2xl font-bold tabular-nums">{faNum(value)}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{label}</p>
    </div>
  );
}

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return t.profile.bmiUnder;
  if (bmi < 25) return t.profile.bmiNormal;
  if (bmi < 30) return t.profile.bmiOver;
  return t.profile.bmiObese;
}

function Page() {
  const hydrated = useHydrated();
  const { plan, logs } = useAppState();
  const onboarding = useOnboarding();
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingPersonal, setEditingPersonal] = useState(false);

  if (!hydrated) {
    return (
      <main className="px-4 pt-6">
        <PageSkeleton />
      </main>
    );
  }

  const totalSets = logs.reduce((n, log) => n + countDoneSets(log), 0);
  const profile = plan?.profile;
  const personal = onboarding.personal;
  const bmi =
    personal && personal.heightCm > 0
      ? personal.weightKg / (personal.heightCm / 100) ** 2
      : null;
  const row = "flex items-center justify-between gap-3 py-3 text-[0.95rem]";

  return (
    <main className="px-4 pt-6">
      <PageHeader title={t.profile.title} />

      <div className="grid grid-cols-3 gap-2.5">
        <Stat icon={Dumbbell} value={logs.length} label={t.profile.totalWorkouts} />
        <Stat icon={Flame} value={currentStreak(logs)} label={t.profile.streak} />
        <Stat icon={ListChecks} value={totalSets} label={t.profile.totalSets} />
      </div>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground">{t.profile.personalInfo}</h2>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setEditingPersonal(true)}
            className="h-9 rounded-xl px-3 text-sm text-primary"
          >
            <Pencil className="size-4" />
            {t.profile.editPersonal}
          </Button>
        </div>
        <div className="rounded-2xl border border-border bg-card px-4">
          {personal ? (
            <dl className="divide-y divide-border">
              <div className={row}>
                <dt className="text-muted-foreground">{t.profile.gender}</dt>
                <dd className="font-medium">{t.genders[personal.gender]}</dd>
              </div>
              <div className={row}>
                <dt className="text-muted-foreground">{t.profile.age}</dt>
                <dd className="font-medium">
                  {faNum(personal.age)} {t.profile.years}
                </dd>
              </div>
              <div className={row}>
                <dt className="text-muted-foreground">{t.profile.height}</dt>
                <dd className="font-medium">
                  {faNum(personal.heightCm)} {t.profile.cm}
                </dd>
              </div>
              <div className={row}>
                <dt className="text-muted-foreground">{t.profile.weight}</dt>
                <dd className="font-medium">
                  {faNum(personal.weightKg)} {t.profile.kg}
                </dd>
              </div>
              <div className={row}>
                <dt className="text-muted-foreground">{t.profile.experience}</dt>
                <dd className="font-medium">{t.experienceLevels[personal.experience].label}</dd>
              </div>
              {bmi !== null && (
                <div className={row}>
                  <dt className="text-muted-foreground">{t.profile.bmi}</dt>
                  <dd className="font-medium">
                    <span dir="ltr" className="tabular-nums">
                      {bmi.toFixed(1)}
                    </span>
                    <span className="ms-2 rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">
                      {bmiCategory(bmi)}
                    </span>
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="py-4 text-sm text-muted-foreground">{t.profile.noPersonalInfo}</p>
          )}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">{t.profile.mySettings}</h2>
        <div className="rounded-2xl border border-border bg-card px-4">
          {profile ? (
            <dl className="divide-y divide-border">
              <div className={row}>
                <dt className="text-muted-foreground">{t.profile.goal}</dt>
                <dd className="font-medium">{t.goals[profile.goal].label}</dd>
              </div>
              <div className={row}>
                <dt className="text-muted-foreground">{t.plan.daysPerWeek}</dt>
                <dd className="font-medium">{faNum(profile.daysPerWeek)}</dd>
              </div>
              <div className={row}>
                <dt className="text-muted-foreground">{t.profile.duration}</dt>
                <dd className="font-medium">
                  {faNum(profile.duration)} {t.common.minutes}
                </dd>
              </div>
              <div className={row}>
                <dt className="shrink-0 text-muted-foreground">{t.profile.equipment}</dt>
                <dd className="min-w-0 truncate font-medium">
                  {t.equipmentSettings[profile.equipment].label}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="py-4 text-sm text-muted-foreground">{t.profile.noSettings}</p>
          )}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">{t.profile.history}</h2>
        {logs.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-5 text-center">
            <p className="font-semibold">{t.profile.historyEmpty}</p>
            <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
              {t.profile.historyEmptyHint}
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {logs.map((log) => (
              <li
                key={log.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{t.dayKinds[log.kind]}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(log.finishedAt)}</p>
                </div>
                <span className="shrink-0 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
                  {faNum(countDoneSets(log))} {t.common.sets}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Button
        type="button"
        variant="ghost"
        onClick={() => setConfirmReset(true)}
        className="mt-6 h-12 w-full rounded-2xl text-base text-destructive"
      >
        <Trash2 className="size-5" />
        {t.profile.reset}
      </Button>
      <p className="mt-2 text-center text-xs text-muted-foreground">{t.profile.savedLocal}</p>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title={t.profile.resetTitle}
        text={t.profile.resetText}
        confirmLabel={t.profile.resetConfirm}
        cancelLabel={t.profile.resetCancel}
        onConfirm={() => actions.resetAll()}
      />

      <BottomSheet
        open={editingPersonal}
        onOpenChange={setEditingPersonal}
        title={t.profile.editPersonal}
      >
        <OnboardingWizard
          mode="edit"
          initial={personal ?? undefined}
          onFinished={() => setEditingPersonal(false)}
        />
      </BottomSheet>
    </main>
  );
}
