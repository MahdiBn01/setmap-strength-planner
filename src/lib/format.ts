export function faNum(n: number): string {
  return n.toLocaleString("fa-IR", { useGrouping: false });
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${faNum(m)}:${rest.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}`;
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(iso));
}

/** Local calendar day as YYYY-MM-DD. */
export function dateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** 0 = Saturday … 6 = Friday. */
export function persianWeekday(d: Date): number {
  return (d.getDay() + 1) % 7;
}
