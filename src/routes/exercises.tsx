import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { ExerciseDetailSheet } from "@/components/exercise-detail-sheet";
import { ExerciseRow, MuscleBadge } from "@/components/exercise-row";
import { PageHeader } from "@/components/page-header";
import { EQUIPMENT_TYPES, EXERCISES, MUSCLES } from "@/data/exercises";
import { useAppState } from "@/lib/store";
import type { EquipmentType, Muscle } from "@/lib/types";
import { cn } from "@/lib/utils";
import { t } from "@/locales";

interface LibrarySearch {
  q?: string;
  muscle?: Muscle;
  equipment?: EquipmentType;
}

function parseSearch(search: Record<string, unknown>): LibrarySearch {
  const out: LibrarySearch = {};
  const q = search["q"];
  if (typeof q === "string" && q !== "") out.q = q;
  const muscle = MUSCLES.find((m) => m === search["muscle"]);
  if (muscle) out.muscle = muscle;
  const equipment = EQUIPMENT_TYPES.find((e) => e === search["equipment"]);
  if (equipment) out.equipment = equipment;
  return out;
}

/** Arabic and Persian keyboards type different letters for ی and ک. */
function normalize(text: string): string {
  return text.trim().toLowerCase().replaceAll("ي", "ی").replaceAll("ك", "ک");
}

export const Route = createFileRoute("/exercises")({
  validateSearch: parseSearch,
  head: () => ({
    meta: [
      { title: t.meta.libraryTitle },
      { name: "description", content: t.meta.libraryDescription },
      { property: "og:title", content: t.meta.libraryTitle },
      { property: "og:description", content: t.meta.libraryDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "h-12 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
        selected
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground active:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

function Page() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { plan } = useAppState();
  const [query, setQuery] = useState(search.q ?? "");
  const [openId, setOpenId] = useState<string | null>(null);

  const update = (patch: Record<string, string | undefined>) =>
    navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (prev) => parseSearch({ ...prev, ...patch }),
    });

  const needle = normalize(query);
  const results = EXERCISES.filter(
    (e) =>
      (!search.muscle || e.muscle === search.muscle) &&
      (!search.equipment || e.equipment === search.equipment) &&
      (needle === "" ||
        normalize(e.name.fa).includes(needle) ||
        e.name.en.toLowerCase().includes(needle)),
  );
  const chipRow = "no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4";

  return (
    <main className="px-4 pt-6">
      <PageHeader title={t.library.title} />

      <label className="relative block">
        <span className="sr-only">{t.library.search}</span>
        <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            void update({ q: e.target.value });
          }}
          placeholder={t.library.search}
          className="h-14 w-full rounded-2xl border border-border bg-card ps-12 pe-4 text-base text-foreground outline-hidden transition-colors placeholder:text-muted-foreground focus:border-primary"
        />
      </label>

      <div role="group" aria-label={t.library.muscleFilter} className={cn(chipRow, "mt-4")}>
        <Chip selected={!search.muscle} onClick={() => void update({ muscle: undefined })}>
          {t.common.all}
        </Chip>
        {MUSCLES.map((muscle) => (
          <Chip
            key={muscle}
            selected={search.muscle === muscle}
            onClick={() => void update({ muscle })}
          >
            {t.muscles[muscle]}
          </Chip>
        ))}
      </div>
      <div role="group" aria-label={t.library.equipmentFilter} className={cn(chipRow, "mt-2")}>
        <Chip selected={!search.equipment} onClick={() => void update({ equipment: undefined })}>
          {t.common.all}
        </Chip>
        {EQUIPMENT_TYPES.map((equipment) => (
          <Chip
            key={equipment}
            selected={search.equipment === equipment}
            onClick={() => void update({ equipment })}
          >
            {t.equipmentTypes[equipment]}
          </Chip>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-border bg-card p-6 text-center">
          <p className="font-semibold">{t.library.empty}</p>
          <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{t.library.emptyHint}</p>
        </div>
      ) : (
        <ul className="mt-5 space-y-2.5">
          {results.map((exercise) => (
            <li key={exercise.id}>
              <ExerciseRow
                exercise={exercise}
                onClick={() => setOpenId(exercise.id)}
                trailing={<MuscleBadge exercise={exercise} />}
              />
            </li>
          ))}
        </ul>
      )}

      <ExerciseDetailSheet
        exerciseId={openId}
        onClose={() => setOpenId(null)}
        onNavigate={setOpenId}
        equipment={plan?.profile.equipment ?? "gym"}
      />
    </main>
  );
}
