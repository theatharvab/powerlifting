# LOCKOUT — Powerlifting Performance Platform

**LOCKOUT** is a dedicated powerlifting performance platform built for competitive powerlifters and serious strength athletes.

The name references the final lockout of a successful lift — the moment of completion.

> Built by **AB LABS**

---

## Features

- **Workout Logger** — Live session tracking with set-by-set logging, RPE, e1RM auto-calculation, and PR detection
- **Exercise Library** — Full searchable exercise bank with per-exercise history, e1RM progress charts, and top sets
- **Training History** — Complete session log with volume, tonnage, and performance trends
- **Progress Analytics** — Strength charts, volume trends, and PR tracking across all exercises
- **Programs** — Structured training blocks with weekly/daily organization and percentage-based loading
- **Planned Workouts** — Schedule future sessions with target weights, reps, and RPE
- **Workout Summary** — Post-session summary with PR highlights, volume stats, and top sets
- **Powerlifting Tools** — Plate calculator, attempt calculator, DOTS/Wilks, warmup generator, weight converter
- **Meets** — Competition management with attempt tracking and result logging

## Design

Industrial Performance aesthetic — graphite surfaces, restrained racing-red accents, technical typography, and information-dense layouts optimized for mobile.

- Fonts: Barlow Condensed · Inter · IBM Plex Mono
- Primary color: `#101214` background, `#D62832` accent
- Mobile-first with bottom navigation

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Zustand (with localStorage persistence)
- Recharts
- React Router

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Data

All data is stored locally in the browser via `localStorage`. No server, no account required. Export/import backup via Settings.

---

*LOCKOUT v1.0 · AB LABS*
