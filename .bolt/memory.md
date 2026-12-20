# Project memory

## Product intent & audience

- **Setmap Strength Planner** — a Persian (Farsi) workout-tracking app, designed mobile-first (phone-app style).
- Core features: today's workout view with set logging, rest timer, and exercise swaps; a step-by-step smart plan generator (goal, days per week, duration, equipment); a searchable exercise library with muscle-group filters; profile with workout stats and history.
- Audience: Persian-speaking users tracking strength training.

## Brand personality & voice

- Fitness-focused, energetic, practical.
- All UI copy is in Persian (RTL layout implied by Farsi UI).

## Visual design & UX direction

- Dark theme with emerald-green accent color.
- Mobile-first layout with four bottom navigation tabs: تمرین (workout), برنامه (plan), حرکات (exercises), پروفایل (profile).
- Best viewed at mobile-sized viewport; treat as a phone app rather than desktop layout.

## Decisions, constraints & rationale

- Framework: Vite + React.
- Project ships with a Bun lock file; dependency installation should use **Bun**, not npm — npm hit an internal dependency-resolution error on install. Bun installed cleanly and the build verified end-to-end.
- Dev server runs automatically for preview.

## Open questions & assumptions

- RTL direction is assumed from the Farsi UI but not yet explicitly confirmed.
- No backend/auth observed yet; data persistence strategy unknown (local-only vs. synced).