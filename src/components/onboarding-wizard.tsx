import { Check } from "lucide-react";
import { useState } from "react";

import { SetmapLogo } from "@/components/setmap-logo";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/format";
import { onboardingActions } from "@/lib/onboarding";
import type { EquipmentSetting, ExperienceLevel, Gender, Goal, PersonalInfo } from "@/lib/types";
import { cn } from "@/lib/utils";
import { t } from "@/locales";

const GENDERS: Gender[] = ["male", "female"];
const EXPERIENCES: ExperienceLevel[] = ["beginner", "intermediate", "advanced"];
const GOALS: Goal[] = ["muscle", "fatloss", "strength", "fitness"];
const DAYS = [2, 3, 4, 5, 6];
const EQUIPMENT: EquipmentSetting[] = ["gym", "home", "bodyweight"];

interface OptionItem {
  value: string;
  label: string;
  hint?: string;
}

function Option({
  item,
  selected,
  onSelect,
}: {
  item: OptionItem;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex min-h-16 w-full items-center gap-3 rounded-2xl border p-4 text-right transition-colors",
        selected ? "border-primary bg-primary/10" : "border-border bg-background active:bg-secondary",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold">{item.label}</span>
        {item.hint && <span className="mt-0.5 block text-sm text-muted-foreground">{item.hint}</span>}
      </span>
      <span
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full border",
          selected ? "border-primary bg-primary text-primary-foreground" : "border-border",
        )}
      >
        {selected && <Check className="size-4" strokeWidth={3} />}
      </span>
    </button>
  );
}

function NumberField({
  value,
  onChange,
  unit,
  min,
  max,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  unit: string;
  min: number;
  max: number;
  label: string;
}) {
  return (
    <div className="space-y-3">
      <label className="block text-center text-sm text-muted-foreground" htmlFor={`onb-${label}`}>
        {label}
      </label>
      <div className="flex items-center justify-center gap-3" dir="ltr">
        <Button
          type="button"
          variant="secondary"
          className="size-14 rounded-2xl text-xl font-bold"
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          −
        </Button>
        <input
          id={`onb-${label}`}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => {
            const n = Number(e.target.value);
            onChange(Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : min);
          }}
          className="h-16 w-28 rounded-2xl border border-border bg-background text-center text-2xl font-bold tabular-nums text-foreground outline-hidden focus:border-primary"
        />
        <Button
          type="button"
          variant="secondary"
          className="size-14 rounded-2xl text-xl font-bold"
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          +
        </Button>
      </div>
      <p className="text-center text-sm text-muted-foreground">{unit}</p>
    </div>
  );
}

const QUESTIONS = [
  t.onboarding.qGender,
  t.onboarding.qAge,
  t.onboarding.qHeight,
  t.onboarding.qWeight,
  t.onboarding.qExperience,
  t.onboarding.qGoal,
  t.onboarding.qDays,
  t.onboarding.qEquipment,
] as const;

const TOTAL_STEPS = QUESTIONS.length + 1; // + welcome step

/**
 * Full onboarding: welcome card, then one question per step.
 * `mode="onboarding"` shows the welcome and saves personal info;
 * `mode="edit"` (profile tab) starts at the questions with saved values.
 */
export function OnboardingWizard({
  mode,
  initial,
  onFinished,
  onCancel,
}: {
  mode: "onboarding" | "edit";
  initial?: PersonalInfo;
  onFinished: (personal: PersonalInfo) => void;
  onCancel?: () => void;
}) {
  const [step, setStep] = useState(mode === "onboarding" ? 0 : 1);
  const [personal, setPersonal] = useState<PersonalInfo>(
    initial ?? { gender: "male", age: 25, heightCm: 175, weightKg: 75, experience: "beginner" },
  );
  // Plan settings are asked inside onboarding but stored on the plan profile,
  // not on PersonalInfo. Kept here so the last step can hand them to the parent.
  const [goalSelection, setGoalSelection] = useState<Goal>("muscle");
  const [daysSelection, setDaysSelection] = useState(3);
  const [equipmentSelection, setEquipmentSelection] = useState<EquipmentSetting>("gym");
  const questionIndex = step - 1;
  const last = step === TOTAL_STEPS - 1;

  const finish = () => {
    onboardingActions.savePersonal(personal);
    onboardingActions.savePlanProfile({
      goal: goalSelection,
      daysPerWeek: daysSelection,
      duration: 60,
      equipment: equipmentSelection,
    });
    onFinished(personal);
  };

  if (step === 0) {
    return (
      <section className="rounded-2xl border border-border bg-card p-6 text-center">
        <SetmapLogo className="mx-auto size-20 rounded-[1.25rem]" />
        <h2 className="mt-5 text-xl font-bold">{t.onboarding.welcome}</h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">{t.onboarding.welcomeText}</p>
        <Button
          type="button"
          onClick={() => setStep(1)}
          className="mt-6 h-14 w-full rounded-2xl text-base font-bold"
        >
          {t.onboarding.start}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="mt-2 h-12 w-full rounded-2xl text-base text-muted-foreground"
          >
            {t.onboarding.skip}
          </Button>
        )}
      </section>
    );
  }

  const questionStep = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {t.onboarding.step} {faNum(questionIndex)} {t.plan.of} {faNum(QUESTIONS.length)}
        </p>
        <div className="flex gap-1.5" aria-hidden="true">
          {QUESTIONS.map((q, i) => (
            <span
              key={q}
              className={cn("h-1.5 w-7 rounded-full transition-colors", i < questionIndex ? "bg-primary" : "bg-secondary")}
            />
          ))}
        </div>
      </div>

      <h2 className="mt-4 text-xl font-bold leading-8">{QUESTIONS[questionIndex]}</h2>

      <div key={step} className="mt-5 animate-in fade-in slide-in-from-left-3 duration-200">
        {questionIndex === 0 && (
          <div className="grid grid-cols-2 gap-2.5">
            {GENDERS.map((g) => (
              <Option
                key={g}
                item={{ value: g, label: t.genders[g] }}
                selected={personal.gender === g}
                onSelect={() => setPersonal({ ...personal, gender: g })}
              />
            ))}
          </div>
        )}
        {questionIndex === 1 && (
          <NumberField
            label={t.onboarding.qAgeHint}
            unit={t.profile.years}
            value={personal.age}
            onChange={(age) => setPersonal({ ...personal, age })}
            min={10}
            max={90}
          />
        )}
        {questionIndex === 2 && (
          <NumberField
            label={t.profile.height}
            unit={t.profile.cm}
            value={personal.heightCm}
            onChange={(heightCm) => setPersonal({ ...personal, heightCm })}
            min={120}
            max={220}
          />
        )}
        {questionIndex === 3 && (
          <NumberField
            label={t.profile.weight}
            unit={t.profile.kg}
            value={personal.weightKg}
            onChange={(weightKg) => setPersonal({ ...personal, weightKg })}
            min={30}
            max={250}
          />
        )}
        {questionIndex === 4 && (
          <div className="space-y-2.5">
            {EXPERIENCES.map((level) => (
              <Option
                key={level}
                item={{ value: level, label: t.experienceLevels[level].label, hint: t.experienceLevels[level].hint }}
                selected={personal.experience === level}
                onSelect={() => setPersonal({ ...personal, experience: level })}
              />
            ))}
          </div>
        )}
        {questionIndex === 5 && (
          <div className="space-y-2.5">
            {GOALS.map((goal) => (
              <Option
                key={goal}
                item={{ value: goal, label: t.goals[goal].label, hint: t.goals[goal].hint }}
                selected={goalSelection === goal}
                onSelect={() => {
                  setGoalSelection(goal);
                  setPersonal({ ...personal, goal });
                }}
              />
            ))}
          </div>
        )}
        {questionIndex === 6 && (
          <div className="grid grid-cols-5 gap-2">
            {DAYS.map((days) => (
              <Option
                key={days}
                item={{ value: String(days), label: faNum(days) }}
                selected={daysSelection === days}
                onSelect={() => {
                  setDaysSelection(days);
                  setPersonal({ ...personal, daysPerWeek: days });
                }}
              />
            ))}
          </div>
        )}
        {questionIndex === 7 && (
          <div className="space-y-2.5">
            {EQUIPMENT.map((eq) => (
              <Option
                key={eq}
                item={{ value: eq, label: t.equipmentSetup[eq].label, hint: t.equipmentSetup[eq].hint }}
                selected={equipmentSelection === eq}
                onSelect={() => {
                  setEquipmentSelection(eq);
                  setPersonal({ ...personal, equipment: eq });
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-2.5">
        <Button
          type="button"
          variant="secondary"
          onClick={() => (step > 1 ? setStep(step - 1) : onCancel?.())}
          className="h-14 flex-1 rounded-2xl text-base"
        >
          {step > 1 ? t.common.back : t.common.close}
        </Button>
        <Button
          type="button"
          onClick={() => (last ? finish() : setStep(step + 1))}
          className="h-14 flex-[2] rounded-2xl text-base font-bold"
        >
          {last ? t.profile.save : t.common.next}
        </Button>
      </div>
    </>
  );

  return <section className="rounded-2xl border border-border bg-card p-5">{questionStep}</section>;
}
