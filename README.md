# Setmap Strength Planner

Build a clean, modern, mobile-first Progressive Web App (PWA) for strength training and workout tracking, inspired by Pathlete.

IMPORTANT LANGUAGE & LAYOUT RULES:
- The entire UI must be in Persian (Farsi) with strict RTL (Right-to-Left) layout (`dir="rtl"`).
- Use the "Vazirmatn" Google Font for crisp, modern Persian typography.
- Use clean, simple, and intuitive Persian labels so any beginner can use it effortlessly.
- Structure all UI text in a separate localization object/file (`src/locales/fa.ts`) so English (`en.ts`) can be added easily later.

VISUAL DESIGN & UX (VERY IMPORTANT):
- Clean, minimalist, high-contrast UI designed for one-handed use on Android phones.
- Default Dark Mode: deep charcoal background (`#0F1115`), elevated card surfaces (`#1A1D24`), subtle borders (`#2A2F3A`), pure white primary text, soft gray secondary text.
- Accent Color: vibrant emerald/lime green (`#10B981` or `#22C55E`) for active buttons, checkmarks, and progress highlights.
- Generous padding, rounded corners (`rounded-2xl`), large touch-friendly buttons (minimum height 48px), zero visual clutter.
- Bottom navigation bar with 4 clear tabs:
  1. تمرین (Workout / Home)
  2. برنامه (Smart Plan)
  3. حرکات (Exercise Library)
  4. پروفایل (Profile & Progress)

CORE FEATURES FOR MVP:
1. Smart Plan Generator (Tab: برنامه):
   - Simple step-by-step onboarding/setup card where the user chooses:
     - Goal (عضله‌سازی، افزایش قدرت، چربی‌سوزی)
     - Days per week (2 to 6 days)
     - Session duration (30, 45, 60, 90 minutes)
     - Available equipment (باشگاه کامل، دمبل و وزن بدن در خانه، فقط وزن بدن)
   - Automatically generates a structured weekly workout split based on these inputs.

2. Workout Tracker / Logger (Tab: تمرین):
   - Shows today's scheduled workout as clean cards.
   - Inside an active workout session:
     - Displays each exercise with its name (Persian + subtle English subtitle), target muscle badge, and a small preview button to see the exercise image/GIF and short form instructions.
     - Clean set table with columns: ست (Set), وزنه (kg), تکرار (Reps), and a large green checkmark button.
     - When a set is checked off, automatically start a sleek floating rest timer at the bottom (default 90 seconds, with +15s / -15s / Skip buttons and a subtle vibration/sound alert when finished).
     - "جایگزینی حرکت" (Swap Exercise) button on every exercise card: opens a smooth bottom sheet showing alternative exercises that target the same muscle group and match the user's equipment.

3. Rich Exercise Database (Tab: حرکات):
   - Include a pre-populated mock dataset of at least 25-30 essential exercises covering all major muscle groups (سینه، پشت، پا، سرشانه، بازو، شکم).
   - Each exercise includes: Persian name, English name, primary muscle group, equipment type, short Persian execution tips, and a placeholder/open-source instructional image URL (or clean SVG/illustration fallback so no broken images ever appear).
   - Instant search bar and horizontal filter chips for muscle groups and equipment.
   - Tapping any exercise opens a clean detail modal with instructions and a list of equivalent swap exercises.

4. Progress & Persistence (Tab: پروفایل):
   - Save all user profiles, generated plans, workout logs, and completed sets in `localStorage` so data persists across reloads and works offline.
   - Show simple, motivating stats: total workouts completed, current streak (روزهای متوالی تمرین), and a clean history list of past sessions.

TECHNICAL REQUIREMENTS:
- React + TypeScript + Tailwind CSS + Lucide Icons.
- Responsive mobile viewport container centered on desktop screens (looks like a real Android app).
- Make sure there are NO broken images, smooth transitions on modals/bottom sheets, and clean error-free code.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bea64cb1-029f-588e-b7aa-7d7ce3f3081f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
