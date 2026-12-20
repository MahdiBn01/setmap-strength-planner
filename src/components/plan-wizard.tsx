import { Check } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/format";
import type { Duration, EquipmentSetting, Goal, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { t } from "@/locales";

const GOALS: Goal[] = ["muscle", "strength", "fatloss"];
const DAYS = [2, 3, 4, 5, 6];
const DURATIONS: Duration[] = [30, 45, 60, 90];
const EQUIPMENT: EquipmentSetting[] = ["gym", "home", "bodyweight"];
const QUESTIONS = [t.plan.qGoal, t.plan.qDays, t.plan.qDuration, t.plan.qEquipment];

function Option({
  selected,
  onClick,
  label,
  hint,
  center,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  hint?: string;
  center?: boolean;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "flex min-h-16 w-full items-center gap-3 rounded-2xl border p-4 transition-colors",
        center ? "justify-center text-center" : "text-right",
        selected ? "border-primary bg-primary/10" : "border-border bg-background active:bg-secondary",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold">{label}</span>
        {hint && <span className="mt-0.5 block text-sm text-muted-foreground">{hint}</span>}
      </span>
      {!center && (
        <span
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full border",
            selected ? "border-primary bg-primary text-primary-foreground" : "border-border",
          )}
        >
          {selected && <Check className="size-4" strokeWidth={3} />}
        </span>
      )}
    </button>
  );
}

interface PlanWizardProps {
  initial?: Profile | undefined;
  onSubmit: (profile: Profile) => void;
  onCancel?: (() => void) | undefined;
}

export function PlanWizard({ initial, onSubmit, onCancel }: PlanWizardProps) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile>(
    initial ?? { goal: "muscle", daysPerWeek: 3, duration: 60, equipment: "gym" },
  );
  const last = step === QUESTIONS.length - 1;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {t.plan.step} {faNum(step + 1)} {t.plan.of} {faNum(QUESTIONS.length)}
        </p>
        <div className="flex gap-1.5" aria-hidden="true">
          {QUESTIONS.map((q, i) => (
            <span
              key={q}
              className={cn(
                "h-1.5 w-7 rounded-full transition-colors",
                i <= step ? "bg-primary" : "bg-secondary",
              )}
            />
          ))}
        </div>
      </div>

      <h2 id="plan-question" className="mt-4 text-xl font-bold leading-8">
        {QUESTIONS[step]}
      </h2>

      <div
        key={step}
        role="radiogroup"
        aria-labelledby="plan-question"
        className="mt-5 animate-in fade-in slide-in-from-left-3 duration-200"
      >
        {step === 0 && (
          <div className="space-y-2.5">
            {GOALS.map((goal) => (
              <Option
                key={goal}
                selected={profile.goal === goal}
                onClick={() => setProfile({ ...profile, goal })}
                label={t.goals[goal].label}
                hint={t.goals[goal].hint}
              />
            ))}
          </div>
        )}
        {step === 1 && (
          <div className="grid grid-cols-5 gap-2">
            {DAYS.map((days) => (
              <Option
                key={days}
                center
                selected={profile.daysPerWeek === days}
                onClick={() => setProfile({ ...profile, daysPerWeek: days })}
                label={faNum(days)}
                hint={t.plan.dayUnit}
              />
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="grid grid-cols-2 gap-2.5">
            {DURATIONS.map((duration) => (
              <Option
                key={duration}
                center
                selected={profile.duration === duration}
                onClick={() => setProfile({ ...profile, duration })}
                label={faNum(duration)}
                hint={t.common.minutes}
              />
            ))}
          </div>
        )}
        {step === 3 && (
          <div className="space-y-2.5">
            {EQUIPMENT.map((equipment) => (
              <Option
                key={equipment}
                selected={profile.equipment === equipment}
                onClick={() => setProfile({ ...profile, equipment })}
                label={t.equipmentSettings[equipment].label}
                hint={t.equipmentSettings[equipment].hint}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-2.5">
        {(step > 0 || onCancel) && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => (step > 0 ? setStep(step - 1) : onCancel?.())}
            className="h-14 flex-1 rounded-2xl text-base"
          >
            {step > 0 ? t.common.back : t.common.close}
          </Button>
        )}
        <Button
          type="button"
          onClick={() => (last ? onSubmit(profile) : setStep(step + 1))}
          className="h-14 flex-[2] rounded-2xl text-base font-bold"
        >
          {last ? t.plan.generate : t.common.next}
        </Button>
      </div>
    </section>
  );
}
