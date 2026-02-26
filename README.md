# Locked In

No exceptions. Task accountability app.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Create Supabase project
1. Go to [supabase.com](https://supabase.com) → New Project
2. Copy your **Project URL** and **anon key** from Settings → API

### 3. Configure environment
```bash
cp .env.example .env
# Fill in your Supabase URL and anon key
```

### 4. Run database migrations
1. Open Supabase Dashboard → SQL Editor → New Query
2. Paste the contents of `supabase/migrations/001_initial_schema.sql`
3. Click **Run**

### 5. Start the dev server
```bash
npm run dev
# → http://localhost:5173
```

## Testing

```bash
# Unit tests (no Supabase needed)
npm test

# E2E tests (requires dev server running + real Supabase)
npm run test:e2e
```

## Build for production

```bash
npm run build
```
Deploy the `dist/` folder to Vercel.

## Project structure

```
src/
  pages/          Landing, Dashboard, Calendar, Login, SignUp
  components/
    dashboard/    Column, TaskCard, FocusBanner, AddTaskModal, EditTaskModal
    calendar/     CalendarGrid, MonthlyRing, StatCards, DetailPanel
    shared/       AuthGuard, Toast, ThemePill
  hooks/          useAuth, useTasks, useCompletions, useCalendar
  lib/            supabase.js, constants.js, periodUtils.js, tierUtils.js, dateUtils.js
  stores/         useUIStore.js
  tests/          unit/, e2e/
```

## Stack

- **Frontend**: React + Vite + Tailwind
- **Backend**: Supabase (Postgres + Auth + Realtime)
- **State**: Zustand (UI only) + React hooks (server data)
- **Forms**: React Hook Form + Zod
- **Tests**: Vitest + Playwright
- **Deploy**: Vercel
