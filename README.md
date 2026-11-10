# IronLog – Powerlifting Performance Platform

A professional, industrial-design powerlifting training platform for competitive powerlifters and serious strength athletes.

## Features

- **Train** – Full workout logger with RPE, set types, exercise library, and smart set inheritance
- **History** – Complete training history with revision tracking and restore-to-original
- **Progress** – Strength progression charts (E1RM), volume trends, PR tracking, and analytics
- **Programs** – Training block management with percentage-based programming
- **Tools** – Plate calculator, percentage calculator, warm-up generator, DOTS/Wilks, attempt calculator, weight converter
- **Meets** – Separate competition management (keeps gym and comp records distinct)
- **Settings** – Athlete profile, accent theme customization (9 presets + custom HEX), data export/import, automatic backups

## Design

**Industrial Performance** – Graphite Racing color palette, Barlow Condensed headings, IBM Plex Mono data display, rectangular components.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS 3**
- **Zustand** (state management + localStorage persistence)
- **React Router 7**
- **Recharts** (analytics charts)
- **Lucide React** (icons)

## Getting Started

### Prerequisites

- Node.js 18+ ([nodejs.org](https://nodejs.org))
- npm 9+

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/ironlog-powerlifting.git
cd ironlog-powerlifting
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── layout/       # AppShell, Sidebar, BottomNav
│   └── ui/           # Button, Input, Card, Modal, Badge, etc.
├── data/
│   └── exercises.ts  # Default exercise library seed data
├── lib/
│   ├── calculations.ts  # Epley 1RM, DOTS, Wilks, plate calc, warm-ups
│   ├── theme.ts         # Accent color presets
│   └── utils.ts         # Formatting helpers
├── pages/
│   ├── Home/         # Training dashboard
│   ├── Train/        # Workout logger
│   ├── History/      # Session history
│   ├── Progress/     # Analytics and charts
│   ├── Programs/     # Training programs
│   ├── Tools/        # Calculator utilities
│   ├── Meets/        # Competition management
│   └── Settings/     # Preferences, theme, data management
├── store/
│   └── index.ts      # Zustand store with localStorage persistence
└── types/
    └── index.ts      # All TypeScript interfaces
```

## Data Persistence

All data is stored in browser localStorage. The app automatically saves 7 rolling backups before any destructive operation. Export via Settings → Data → Export JSON.

## Deployment

Deploy the `dist/` folder to any static host (Vercel, Netlify, GitHub Pages).

## Roadmap

- Multi-user accounts (Supabase)
- Cloud sync
- Coach/athlete portal
- Mobile app
- Advanced RPE autoregulation

## License

MIT
