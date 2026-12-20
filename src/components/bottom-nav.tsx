import { Link, useLocation } from "@tanstack/react-router";
import { CalendarDays, Dumbbell, ListChecks, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";
import { t } from "@/locales";

const TABS = [
  { to: "/", label: t.nav.workout, icon: Dumbbell },
  { to: "/plan", label: t.nav.plan, icon: CalendarDays },
  { to: "/exercises", label: t.nav.exercises, icon: ListChecks },
  { to: "/profile", label: t.nav.profile, icon: UserRound },
] as const;

export function BottomNav() {
  const pathname = useLocation({ select: (l) => l.pathname });
  return (
    <nav
      aria-label={t.appName}
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:border-x"
    >
      <ul className="grid grid-cols-4">
        {TABS.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-14 items-center justify-center rounded-full transition-colors",
                    active && "bg-primary/15",
                  )}
                >
                  <Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
