# Schedule Builder — Design Spec

A single-page web app for building a personal schedule for AI Engineer Europe 2026 (April 8-10, London). The user steps through grouped time slots, selects one session per slot (or skips), and downloads the result as a markdown schedule grid.


## Data Model


### Source Data

`sessions/sessions-sorted.json` — 168 sessions pre-sorted by day and time. Imported as a static JSON module at build time.

**Session fields:**

```ts
type Session = {
  title?: string
  day: string
  time: string
  room: string
  type: "workshop" | "talk" | "keynote" | "track_keynote" | "lightning" | "expo_session"
  speakers: string[]
  description?: string
  track?: string
}
```

31 sessions are missing a `title`. For display, these use a generated title: `"{Type} — {Speakers}"`.


### Time Slot Grouping

Sessions are grouped into time slot groups by overlapping time ranges:

1. Walk sessions in chronological order.
2. If a session's start time falls before the current group's latest end time, add it to the current group.
3. Otherwise, start a new group.

Each group contains:

- `day: string` — "April 8", "April 9", or "April 10"
- `timeRange: string` — display label from earliest start to latest end in the group
- `sessions: Session[]` — all sessions in that overlap window

April 8 has 4 large workshop blocks. April 9-10 have many short-talk slots that merge where overlapping. Expected total: ~30 groups.


## App Flow

Three screens managed by React Router:


### Landing (`/`)

Conference name, dates, location. A "Start Building Schedule" button navigates to the wizard.


### Wizard (`/build`)

Linear stepper through time slot groups.

**State** via `useReducer`:

```ts
type WizardState = {
  currentStep: number
  selections: Map<number, Session>
  skipped: Set<number>
}
```

**Actions:** `SELECT_SESSION`, `SKIP`, `NEXT`, `GO_BACK`, `RESTART`

**Step behavior:**

- Displays the day + time range header (e.g., "April 9 — 9:10-9:30am")
- Lists available sessions as stacked cards (full-width rows)
- User clicks a card to select it (highlighted border + check indicator)
- Bottom navigation: Back | Skip | Next
  - Back: returns to previous step with the previous selection pre-highlighted. Disabled on step 1.
  - Skip: advances without selecting. Marks the group as skipped.
  - Next: advances with the current selection. Disabled until a session is selected.
- Restart button always visible in the header. Returns to step 1, clears all state.
- Progress indicator shows current step / total steps.

**End of wizard:** When advancing past the last group, navigate to `/summary`.


### Summary (`/summary`)

Displays the complete schedule as a visual preview (same format as the markdown output). Offers a "Download" button that saves `my-schedule.md` via browser file download.


## UI Layout & Styling


### Layout

- **Fixed header:** conference name, progress bar, restart button, dark/light mode toggle
- **Scrollable content area:** centered, max-width ~800px
- **Bottom navigation bar:** Back / Skip / Next buttons


### Session Cards (Stacked List)

Each card is a full-width row containing:

- Session type badge + room (small, uppercase, muted text)
- Title (bold; truncated with hover tooltip for long titles)
- Speakers
- Track badge if present

Selected card receives a highlighted border and check indicator.


### April 8 Distinction

Workshop cards use a subtle visual distinction (accent color or "Workshop" banner) since April 8 is workshop-only with longer time blocks.


### Theme

- **Dark mode by default**, light mode available via toggle
- Tailwind CSS `class` strategy on `<html>` for dark/light switching
- Clean sans-serif typography, high contrast, vibrant accent color for selections and interactive elements
- Subtle micro-interactions: card hover effects, selection transitions

### Responsive

Single-column layout scales naturally to mobile. Same stacked card design works at all widths.

## Markdown Export

Generated client-side. One table per day, schedule grid format:

```markdown
# My Schedule — AI Engineer Europe 2026

## April 8

| Time | Session | Room | Speakers |
|------|---------|------|----------|
| 9:00-10:20am | Building with Claude Code... | St. James | Ash Prabaker, Andrew Wilson |
| 10:40am-12:00pm | *(skipped)* | — | — |

## April 9

| Time | Session | Room | Speakers |
|------|---------|------|----------|
| 9:10-9:30am | Retrieval-Augmented Everything | Westminster | Alex Torres |
...
```

- Skipped time slots appear as `*(skipped)*`
- Downloaded as `my-schedule.md` via browser file download API

## Tech Stack

- **Vite** — build tool
- **React** — UI framework
- **TypeScript** — type safety
- **React Router** — page routing (landing → wizard → summary)
- **Tailwind CSS v4** — styling

Session data is imported as a static JSON module — no API, no server, no authentication.

## Project Structure

```
app/
  src/
    main.tsx
    App.tsx
    data/
      sessions-sorted.json
      groupSessions.ts
    pages/
      Landing.tsx
      Wizard.tsx
      Summary.tsx
    components/
      SessionCard.tsx
      ProgressBar.tsx
      ThemeToggle.tsx
    hooks/
      useWizard.ts
    utils/
      generateMarkdown.ts
  index.html
  tailwind.config.ts
  vite.config.ts
  package.json
```

## Build & Deploy

- `npm run dev` — local development server
- `npm run build` — produces static files in `dist/`
- Deploy `dist/` to Firebase Hosting (static files only)
