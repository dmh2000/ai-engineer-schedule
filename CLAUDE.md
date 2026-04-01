# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Conference schedule builder for AI Engineer Europe 2026 (April 8-10, London). Two parts:
- `sessions/` — Raw session data (168 sessions) and a Python sort script
- `app/` — React SPA that walks users through time slots to build a personal schedule, then exports it as markdown

## Commands

### App (from `app/`)

```bash
npm run dev          # Vite dev server with HMR (uses committed sessions-sorted.json as-is)
npm run build        # Copies sessions-sorted.json from sessions/, then TypeScript check + production build (output: dist/)
npm run lint         # ESLint
npm run preview      # Preview production build
npx vitest run       # Run all tests
npx vitest run src/data/groupSessions.test.ts   # Run a single test file
```

### Python utility (from `sessions/`)

```bash
python sessions.py                # Sort sessions.json by day/time, output to stdout
python sessions.py > out.json     # Save sorted output
```

Python 3.12, virtualenv managed by `uv` (`.venv/`).

## Architecture

### Data Flow

1. `sessions-sorted.json` is imported as a static JSON module at build time. `npm run build` auto-copies it from `sessions/sessions-sorted.json` via a `prebuild` script; `npm run dev` uses whatever is committed in `app/src/data/`
2. `groupSessions()` parses time ranges and groups overlapping sessions into time slot groups
3. `useWizard()` reducer manages wizard state: current step, selections, skips, navigation
4. User steps through groups picking one session per slot (or skipping)
5. `generateMarkdown()` formats selections into a per-day table grid for download

### Routing

Three pages via React Router: Landing (`/`), Wizard (`/build`), Summary (`/summary`). State is passed from Wizard to Summary via `navigate()` location state (serialized Map/Set).

### Key Design Decisions

- **Session grouping by overlap**: Sessions whose time ranges overlap are merged into a single choice group. The algorithm walks sorted sessions and extends the current group's end time when overlap is detected. Different days always start a new group.
- **Time parsing**: Handles formats like "3:30-5:30pm" and "10:40am-12:00pm". When the start time lacks am/pm, it borrows from the end time.
- **No backend**: All data is baked into the build. No API, no auth, no server. Deploy `dist/` as static files (Firebase Hosting).
- **Dark mode default**: Uses Tailwind `class` strategy on `<html>`. ThemeToggle flips the class.
- **Sessions without titles** (31 of 168): Displayed as "{Type} — {Speakers}" via `getDisplayTitle()`.

## Tech Stack

React 19, TypeScript, Vite, React Router v7, Tailwind CSS v4, Vitest with jsdom
