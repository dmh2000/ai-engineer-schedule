# Schedule Builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a client-side React SPA that walks the user through AI Engineer Europe 2026 sessions grouped by time slot, lets them select one per slot, and exports the result as a markdown schedule grid.

**Architecture:** Single-page wizard with `useReducer` state management. Sessions are grouped by overlapping time ranges at build time. Three routes: landing, wizard stepper, summary/download. All data baked into the app as a static JSON import.

**Tech Stack:** Vite, React 19, TypeScript, React Router v7, Tailwind CSS v4

**Spec:** `docs/superpowers/specs/2026-03-31-schedule-builder-design.md`

---

## File Structure

```
app/
  src/
    main.tsx                    — React entry point, mounts App
    App.tsx                     — React Router setup (/, /build, /summary)
    types.ts                    — Session and TimeSlotGroup types
    data/
      sessions-sorted.json      — Copied from sessions/sessions-sorted.json
      groupSessions.ts          — Time parsing + overlap grouping logic
    pages/
      Landing.tsx               — Conference info + "Start" button
      Wizard.tsx                — Stepper UI, uses useWizard hook
      Summary.tsx               — Schedule preview table + download button
    components/
      SessionCard.tsx            — Single session row (type badge, title, speakers, track)
      ProgressBar.tsx            — Step N of M progress indicator
      ThemeToggle.tsx            — Dark/light mode toggle button
    hooks/
      useWizard.ts              — useReducer: selections, skips, currentStep, navigation
    utils/
      generateMarkdown.ts       — Builds markdown schedule grid from selections
  index.html                    — HTML shell
  vite.config.ts                — Vite config with JSON import
  package.json
```

---

### Task 1: Project Scaffolding

**Files:**
- Create: `app/package.json`
- Create: `app/vite.config.ts`
- Create: `app/index.html`
- Create: `app/src/main.tsx`
- Create: `app/src/App.tsx`
- Create: `app/src/main.css`

- [ ] **Step 1: Initialize the Vite project**

Run from the repo root:

```bash
cd /home/dmh2000/projects/ai-engineer
npm create vite@latest app -- --template react-ts
```

- [ ] **Step 2: Install dependencies**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npm install react-router-dom
npm install -D tailwindcss @tailwindcss/vite
```

- [ ] **Step 3: Configure Tailwind in vite.config.ts**

Replace `app/vite.config.ts` with:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

- [ ] **Step 4: Set up Tailwind CSS entry point**

Replace `app/src/index.css` with:

```css
@import "tailwindcss";
```

- [ ] **Step 5: Set up dark mode class on HTML**

Replace `app/index.html` with:

```html
<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Schedule Builder — AI Engineer Europe 2026</title>
  </head>
  <body class="bg-gray-950 text-gray-100 min-h-screen">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Create minimal App with router**

Replace `app/src/App.tsx` with:

```tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";

function Placeholder({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold">{name}</h1>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Placeholder name="Landing" />} />
        <Route path="/build" element={<Placeholder name="Wizard" />} />
        <Route path="/summary" element={<Placeholder name="Summary" />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 7: Update main.tsx**

Replace `app/src/main.tsx` with:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 8: Verify the dev server starts**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npm run dev
```

Expected: Vite dev server starts, visiting `http://localhost:5173` shows "Landing". Navigating to `/build` shows "Wizard", `/summary` shows "Summary".

- [ ] **Step 9: Clean up scaffolding files**

Delete the Vite template files that are not needed:

```bash
rm -f app/src/App.css app/src/assets/react.svg app/public/vite.svg
```

- [ ] **Step 10: Commit**

```bash
git add app/
git commit -m "feat: scaffold Vite + React + Tailwind + React Router app"
```

---

### Task 2: Types and Session Data

**Files:**
- Create: `app/src/types.ts`
- Create: `app/src/data/sessions-sorted.json` (copy)

- [ ] **Step 1: Define types**

Create `app/src/types.ts`:

```ts
export type SessionType =
  | "workshop"
  | "talk"
  | "keynote"
  | "track_keynote"
  | "lightning"
  | "expo_session";

export type Session = {
  title?: string;
  day: string;
  time: string;
  room: string;
  type: SessionType;
  speakers: string[];
  description?: string;
  track?: string;
};

export type SessionData = {
  conference: string;
  dates: string;
  location: string;
  website: string;
  totalSessions: number;
  sessions: Session[];
};

export type TimeSlotGroup = {
  day: string;
  timeRange: string;
  sessions: Session[];
};
```

- [ ] **Step 2: Copy session data into the app**

```bash
cp sessions/sessions-sorted.json app/src/data/sessions-sorted.json
```

- [ ] **Step 3: Commit**

```bash
git add app/src/types.ts app/src/data/sessions-sorted.json
git commit -m "feat: add session types and sorted session data"
```

---

### Task 3: Time Slot Grouping Logic

**Files:**
- Create: `app/src/data/groupSessions.ts`
- Create: `app/src/data/groupSessions.test.ts`

- [ ] **Step 1: Write the failing test**

Create `app/src/data/groupSessions.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { parseTime, groupSessions } from "./groupSessions";
import type { Session } from "../types";

describe("parseTime", () => {
  it("parses a time range with am/pm on end only", () => {
    const result = parseTime("3:30-5:30pm");
    expect(result).toEqual({ startMinutes: 930, endMinutes: 1050 });
  });

  it("parses a time range with am/pm on both parts", () => {
    const result = parseTime("10:40am-12:00pm");
    expect(result).toEqual({ startMinutes: 640, endMinutes: 720 });
  });

  it("parses a time range with am on end only", () => {
    const result = parseTime("9:00-10:20am");
    expect(result).toEqual({ startMinutes: 540, endMinutes: 620 });
  });

  it("handles noon correctly", () => {
    const result = parseTime("12:00-12:20pm");
    expect(result).toEqual({ startMinutes: 720, endMinutes: 740 });
  });
});

describe("groupSessions", () => {
  const session = (day: string, time: string, title: string): Session => ({
    day,
    time,
    room: "Room A",
    type: "talk",
    speakers: ["Speaker"],
    title,
  });

  it("groups concurrent sessions into one slot", () => {
    const sessions = [
      session("April 9", "9:00-9:20am", "Talk A"),
      session("April 9", "9:00-9:20am", "Talk B"),
      session("April 9", "9:00-9:20am", "Talk C"),
    ];
    const groups = groupSessions(sessions);
    expect(groups).toHaveLength(1);
    expect(groups[0].sessions).toHaveLength(3);
    expect(groups[0].day).toBe("April 9");
    expect(groups[0].timeRange).toBe("9:00-9:20am");
  });

  it("groups overlapping sessions together", () => {
    const sessions = [
      session("April 9", "9:00-9:20am", "Talk A"),
      session("April 9", "9:10-9:30am", "Talk B"),
    ];
    const groups = groupSessions(sessions);
    expect(groups).toHaveLength(1);
    expect(groups[0].sessions).toHaveLength(2);
    expect(groups[0].timeRange).toBe("9:00-9:30am");
  });

  it("separates non-overlapping sessions", () => {
    const sessions = [
      session("April 9", "9:00-9:20am", "Talk A"),
      session("April 9", "10:00-10:20am", "Talk B"),
    ];
    const groups = groupSessions(sessions);
    expect(groups).toHaveLength(2);
  });

  it("separates sessions on different days", () => {
    const sessions = [
      session("April 8", "9:00-10:20am", "Workshop A"),
      session("April 9", "9:00-9:20am", "Talk A"),
    ];
    const groups = groupSessions(sessions);
    expect(groups).toHaveLength(2);
    expect(groups[0].day).toBe("April 8");
    expect(groups[1].day).toBe("April 9");
  });
});
```

- [ ] **Step 2: Install vitest and run test to verify it fails**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npm install -D vitest
npx vitest run src/data/groupSessions.test.ts
```

Expected: FAIL — cannot find module `./groupSessions`

- [ ] **Step 3: Implement groupSessions**

Create `app/src/data/groupSessions.ts`:

```ts
import type { Session, TimeSlotGroup } from "../types";

type ParsedTime = { startMinutes: number; endMinutes: number };

/**
 * Parse a time range string like "3:30-5:30pm" or "10:40am-12:00pm"
 * into start/end as minutes since midnight.
 */
export function parseTime(timeStr: string): ParsedTime {
  const parts = timeStr.split("-");
  const startRaw = parts[0].trim();
  const endRaw = parts[1].trim();

  const endAmPm = endRaw.match(/(am|pm)/i)?.[1]?.toLowerCase() ?? "am";
  const startAmPm =
    startRaw.match(/(am|pm)/i)?.[1]?.toLowerCase() ?? endAmPm;

  return {
    startMinutes: toMinutes(startRaw.replace(/(am|pm)/i, ""), startAmPm),
    endMinutes: toMinutes(endRaw.replace(/(am|pm)/i, ""), endAmPm),
  };
}

function toMinutes(raw: string, amPm: string): number {
  const [hStr, mStr] = raw.split(":");
  let h = parseInt(hStr, 10);
  const m = mStr ? parseInt(mStr, 10) : 0;

  if (amPm === "pm" && h !== 12) h += 12;
  if (amPm === "am" && h === 12) h = 0;

  return h * 60 + m;
}

/**
 * Format minutes since midnight back to a display string like "9:00am" or "12:20pm".
 */
function formatMinutes(minutes: number): string {
  let h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const amPm = h >= 12 ? "pm" : "am";

  if (h > 12) h -= 12;
  if (h === 0) h = 12;

  return m === 0 ? `${h}:00${amPm}` : `${h}:${m.toString().padStart(2, "0")}${amPm}`;
}

/**
 * Group pre-sorted sessions into time slot groups by overlapping time ranges.
 * Sessions must be sorted by day then start time (as in sessions-sorted.json).
 */
export function groupSessions(sessions: Session[]): TimeSlotGroup[] {
  if (sessions.length === 0) return [];

  const groups: TimeSlotGroup[] = [];
  let currentDay = sessions[0].day;
  let currentParsed = parseTime(sessions[0].time);
  let currentSessions: Session[] = [sessions[0]];

  for (let i = 1; i < sessions.length; i++) {
    const s = sessions[i];
    const parsed = parseTime(s.time);

    if (s.day === currentDay && parsed.startMinutes < currentParsed.endMinutes) {
      // Overlapping — extend the group
      currentSessions.push(s);
      if (parsed.endMinutes > currentParsed.endMinutes) {
        currentParsed.endMinutes = parsed.endMinutes;
      }
    } else {
      // New group
      groups.push({
        day: currentDay,
        timeRange: `${formatMinutes(currentParsed.startMinutes)}-${formatMinutes(currentParsed.endMinutes)}`,
        sessions: currentSessions,
      });
      currentDay = s.day;
      currentParsed = parsed;
      currentSessions = [s];
    }
  }

  // Push last group
  groups.push({
    day: currentDay,
    timeRange: `${formatMinutes(currentParsed.startMinutes)}-${formatMinutes(currentParsed.endMinutes)}`,
    sessions: currentSessions,
  });

  return groups;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npx vitest run src/data/groupSessions.test.ts
```

Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add app/src/data/groupSessions.ts app/src/data/groupSessions.test.ts app/package.json
git commit -m "feat: add time parsing and session grouping logic with tests"
```

---

### Task 4: Wizard State Management (useWizard Hook)

**Files:**
- Create: `app/src/hooks/useWizard.ts`
- Create: `app/src/hooks/useWizard.test.ts`

- [ ] **Step 1: Write the failing test**

Create `app/src/hooks/useWizard.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useWizard } from "./useWizard";
import type { Session, TimeSlotGroup } from "../types";

const mockSession = (title: string): Session => ({
  title,
  day: "April 9",
  time: "9:00-9:20am",
  room: "Room A",
  type: "talk",
  speakers: ["Speaker"],
});

const mockGroups: TimeSlotGroup[] = [
  { day: "April 9", timeRange: "9:00-9:20am", sessions: [mockSession("A"), mockSession("B")] },
  { day: "April 9", timeRange: "9:20-9:40am", sessions: [mockSession("C"), mockSession("D")] },
  { day: "April 9", timeRange: "10:00-10:20am", sessions: [mockSession("E")] },
];

describe("useWizard", () => {
  it("starts at step 0", () => {
    const { result } = renderHook(() => useWizard(mockGroups));
    expect(result.current.currentStep).toBe(0);
    expect(result.current.isComplete).toBe(false);
  });

  it("selects a session", () => {
    const { result } = renderHook(() => useWizard(mockGroups));
    act(() => result.current.selectSession(mockGroups[0].sessions[0]));
    expect(result.current.currentSelection).toBe(mockGroups[0].sessions[0]);
  });

  it("advances to next step", () => {
    const { result } = renderHook(() => useWizard(mockGroups));
    act(() => result.current.selectSession(mockGroups[0].sessions[0]));
    act(() => result.current.next());
    expect(result.current.currentStep).toBe(1);
    expect(result.current.selections.get(0)).toBe(mockGroups[0].sessions[0]);
  });

  it("skips a step", () => {
    const { result } = renderHook(() => useWizard(mockGroups));
    act(() => result.current.skip());
    expect(result.current.currentStep).toBe(1);
    expect(result.current.skipped.has(0)).toBe(true);
  });

  it("goes back with selection pre-highlighted", () => {
    const { result } = renderHook(() => useWizard(mockGroups));
    const selected = mockGroups[0].sessions[1];
    act(() => result.current.selectSession(selected));
    act(() => result.current.next());
    act(() => result.current.goBack());
    expect(result.current.currentStep).toBe(0);
    expect(result.current.currentSelection).toBe(selected);
  });

  it("goes back to a skipped step with no selection", () => {
    const { result } = renderHook(() => useWizard(mockGroups));
    act(() => result.current.skip());
    act(() => result.current.goBack());
    expect(result.current.currentStep).toBe(0);
    expect(result.current.currentSelection).toBeNull();
  });

  it("restarts to initial state", () => {
    const { result } = renderHook(() => useWizard(mockGroups));
    act(() => result.current.selectSession(mockGroups[0].sessions[0]));
    act(() => result.current.next());
    act(() => result.current.restart());
    expect(result.current.currentStep).toBe(0);
    expect(result.current.selections.size).toBe(0);
    expect(result.current.skipped.size).toBe(0);
  });

  it("marks complete when past last step", () => {
    const { result } = renderHook(() => useWizard(mockGroups));
    act(() => result.current.skip());
    act(() => result.current.skip());
    act(() => result.current.skip());
    expect(result.current.isComplete).toBe(true);
  });
});
```

- [ ] **Step 2: Install testing library and run test to verify it fails**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npm install -D @testing-library/react @testing-library/jest-dom jsdom
```

Add to `app/vite.config.ts` — replace the entire file:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "jsdom",
  },
});
```

```bash
npx vitest run src/hooks/useWizard.test.ts
```

Expected: FAIL — cannot find module `./useWizard`

- [ ] **Step 3: Implement useWizard**

Create `app/src/hooks/useWizard.ts`:

```ts
import { useReducer, useMemo } from "react";
import type { Session, TimeSlotGroup } from "../types";

type WizardState = {
  currentStep: number;
  selections: Map<number, Session>;
  skipped: Set<number>;
  currentSelection: Session | null;
};

type WizardAction =
  | { type: "SELECT_SESSION"; session: Session }
  | { type: "NEXT" }
  | { type: "SKIP" }
  | { type: "GO_BACK"; prevSelection: Session | null }
  | { type: "RESTART" };

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "SELECT_SESSION":
      return { ...state, currentSelection: action.session };

    case "NEXT":
      return {
        ...state,
        selections: new Map(state.selections).set(
          state.currentStep,
          state.currentSelection!
        ),
        skipped: (() => {
          const s = new Set(state.skipped);
          s.delete(state.currentStep);
          return s;
        })(),
        currentStep: state.currentStep + 1,
        currentSelection: null,
      };

    case "SKIP":
      return {
        ...state,
        skipped: new Set(state.skipped).add(state.currentStep),
        selections: (() => {
          const m = new Map(state.selections);
          m.delete(state.currentStep);
          return m;
        })(),
        currentStep: state.currentStep + 1,
        currentSelection: null,
      };

    case "GO_BACK":
      return {
        ...state,
        currentStep: state.currentStep - 1,
        currentSelection: action.prevSelection,
      };

    case "RESTART":
      return {
        currentStep: 0,
        selections: new Map(),
        skipped: new Set(),
        currentSelection: null,
      };
  }
}

export function useWizard(groups: TimeSlotGroup[]) {
  const [state, dispatch] = useReducer(wizardReducer, {
    currentStep: 0,
    selections: new Map(),
    skipped: new Set(),
    currentSelection: null,
  });

  const actions = useMemo(
    () => ({
      selectSession: (session: Session) =>
        dispatch({ type: "SELECT_SESSION", session }),
      next: () => dispatch({ type: "NEXT" }),
      skip: () => dispatch({ type: "SKIP" }),
      goBack: () =>
        dispatch({
          type: "GO_BACK",
          prevSelection:
            state.selections.get(state.currentStep - 1) ?? null,
        }),
      restart: () => dispatch({ type: "RESTART" }),
    }),
    [state.selections, state.currentStep]
  );

  return {
    currentStep: state.currentStep,
    selections: state.selections,
    skipped: state.skipped,
    currentSelection: state.currentSelection,
    isComplete: state.currentStep >= groups.length,
    totalSteps: groups.length,
    ...actions,
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npx vitest run src/hooks/useWizard.test.ts
```

Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add app/src/hooks/useWizard.ts app/src/hooks/useWizard.test.ts app/vite.config.ts app/package.json app/package-lock.json
git commit -m "feat: add useWizard reducer hook with tests"
```

---

### Task 5: Markdown Export

**Files:**
- Create: `app/src/utils/generateMarkdown.ts`
- Create: `app/src/utils/generateMarkdown.test.ts`

- [ ] **Step 1: Write the failing test**

Create `app/src/utils/generateMarkdown.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { generateMarkdown } from "./generateMarkdown";
import type { Session, TimeSlotGroup } from "../types";

const session = (title: string, room: string, speakers: string[]): Session => ({
  title,
  day: "April 9",
  time: "9:00-9:20am",
  room,
  type: "talk",
  speakers,
});

describe("generateMarkdown", () => {
  it("generates a schedule grid with selections and skips", () => {
    const groups: TimeSlotGroup[] = [
      {
        day: "April 9",
        timeRange: "9:00-9:20am",
        sessions: [session("Talk A", "Abbey", ["Alice"])],
      },
      {
        day: "April 9",
        timeRange: "9:20-9:40am",
        sessions: [session("Talk B", "Wesley", ["Bob"])],
      },
      {
        day: "April 10",
        timeRange: "10:00-10:20am",
        sessions: [session("Talk C", "Moore", ["Carol"])],
      },
    ];

    const selections = new Map<number, Session>();
    selections.set(0, groups[0].sessions[0]);
    selections.set(2, groups[2].sessions[0]);

    const skipped = new Set<number>([1]);

    const md = generateMarkdown(groups, selections, skipped);

    expect(md).toContain("# My Schedule — AI Engineer Europe 2026");
    expect(md).toContain("## April 9");
    expect(md).toContain("## April 10");
    expect(md).toContain("| 9:00-9:20am | Talk A | Abbey | Alice |");
    expect(md).toContain("| 9:20-9:40am | *(skipped)* | — | — |");
    expect(md).toContain("| 10:00-10:20am | Talk C | Moore | Carol |");
  });

  it("uses generated title for sessions without title", () => {
    const noTitleSession: Session = {
      day: "April 9",
      time: "9:00-9:20am",
      room: "Abbey",
      type: "workshop",
      speakers: ["Alice", "Bob"],
    };

    const groups: TimeSlotGroup[] = [
      { day: "April 9", timeRange: "9:00-9:20am", sessions: [noTitleSession] },
    ];

    const selections = new Map<number, Session>();
    selections.set(0, noTitleSession);

    const md = generateMarkdown(groups, selections, new Set());
    expect(md).toContain("Workshop — Alice, Bob");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npx vitest run src/utils/generateMarkdown.test.ts
```

Expected: FAIL — cannot find module `./generateMarkdown`

- [ ] **Step 3: Implement generateMarkdown**

Create `app/src/utils/generateMarkdown.ts`:

```ts
import type { Session, TimeSlotGroup } from "../types";

export function getDisplayTitle(session: Session): string {
  if (session.title) return session.title;
  const type = session.type.charAt(0).toUpperCase() + session.type.slice(1).replace("_", " ");
  const speakers = session.speakers.join(", ");
  return speakers ? `${type} — ${speakers}` : type;
}

export function generateMarkdown(
  groups: TimeSlotGroup[],
  selections: Map<number, Session>,
  skipped: Set<number>
): string {
  const lines: string[] = ["# My Schedule — AI Engineer Europe 2026", ""];

  // Group by day
  const dayGroups = new Map<string, { groupIndex: number; group: TimeSlotGroup }[]>();
  groups.forEach((group, i) => {
    const list = dayGroups.get(group.day) ?? [];
    list.push({ groupIndex: i, group });
    dayGroups.set(group.day, list);
  });

  for (const [day, entries] of dayGroups) {
    lines.push(`## ${day}`, "");
    lines.push("| Time | Session | Room | Speakers |");
    lines.push("|------|---------|------|----------|");

    for (const { groupIndex, group } of entries) {
      if (skipped.has(groupIndex)) {
        lines.push(`| ${group.timeRange} | *(skipped)* | — | — |`);
      } else if (selections.has(groupIndex)) {
        const s = selections.get(groupIndex)!;
        const title = getDisplayTitle(s);
        const speakers = s.speakers.join(", ") || "—";
        lines.push(`| ${group.timeRange} | ${title} | ${s.room} | ${speakers} |`);
      }
    }

    lines.push("");
  }

  return lines.join("\n");
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npx vitest run src/utils/generateMarkdown.test.ts
```

Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add app/src/utils/generateMarkdown.ts app/src/utils/generateMarkdown.test.ts
git commit -m "feat: add markdown schedule grid generator with tests"
```

---

### Task 6: ThemeToggle Component

**Files:**
- Create: `app/src/components/ThemeToggle.tsx`

- [ ] **Step 1: Create ThemeToggle**

Create `app/src/components/ThemeToggle.tsx`:

```tsx
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <button
      onClick={() => setDark(!dark)}
      className="p-2 rounded-lg bg-gray-800 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors text-sm"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
```

- [ ] **Step 2: Verify it renders**

Import and place `<ThemeToggle />` temporarily in `App.tsx` to verify it renders and toggles the `dark` class on `<html>`. Check in browser that clicking it changes theme.

- [ ] **Step 3: Commit**

```bash
git add app/src/components/ThemeToggle.tsx
git commit -m "feat: add dark/light mode toggle component"
```

---

### Task 7: ProgressBar Component

**Files:**
- Create: `app/src/components/ProgressBar.tsx`

- [ ] **Step 1: Create ProgressBar**

Create `app/src/components/ProgressBar.tsx`:

```tsx
type Props = {
  current: number;
  total: number;
};

export default function ProgressBar({ current, total }: Props) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="w-full">
      <div className="flex justify-between text-sm text-gray-400 dark:text-gray-500 mb-1">
        <span>
          Step {Math.min(current + 1, total)} of {total}
        </span>
        <span>{pct}%</span>
      </div>
      <div className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/src/components/ProgressBar.tsx
git commit -m "feat: add progress bar component"
```

---

### Task 8: SessionCard Component

**Files:**
- Create: `app/src/components/SessionCard.tsx`

- [ ] **Step 1: Create SessionCard**

Create `app/src/components/SessionCard.tsx`:

```tsx
import type { Session } from "../types";
import { getDisplayTitle } from "../utils/generateMarkdown";

type Props = {
  session: Session;
  selected: boolean;
  onClick: () => void;
};

const typeBadgeColors: Record<string, string> = {
  workshop: "bg-amber-500/20 text-amber-400",
  talk: "bg-indigo-500/20 text-indigo-400",
  keynote: "bg-rose-500/20 text-rose-400",
  track_keynote: "bg-rose-500/20 text-rose-400",
  lightning: "bg-emerald-500/20 text-emerald-400",
  expo_session: "bg-cyan-500/20 text-cyan-400",
};

export default function SessionCard({ session, selected, onClick }: Props) {
  const title = getDisplayTitle(session);
  const typeLabel = session.type.replace("_", " ");
  const badgeColor = typeBadgeColors[session.type] ?? "bg-gray-500/20 text-gray-400";

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-lg p-4 border transition-all duration-200 flex items-center gap-4 hover:border-indigo-500/50 cursor-pointer ${
        selected
          ? "border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/30"
          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
      }`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`text-xs font-medium uppercase px-2 py-0.5 rounded ${badgeColor}`}
          >
            {typeLabel}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-500">
            {session.room}
          </span>
          {session.track && (
            <span className="text-xs text-gray-400 dark:text-gray-600">
              · {session.track}
            </span>
          )}
        </div>
        <h3
          className="font-semibold text-gray-900 dark:text-gray-100 truncate"
          title={title}
        >
          {title}
        </h3>
        {session.speakers.length > 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {session.speakers.join(", ")}
          </p>
        )}
      </div>

      <div
        className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
          selected
            ? "border-indigo-500 bg-indigo-500 text-white"
            : "border-gray-300 dark:border-gray-600"
        }`}
      >
        {selected && (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </button>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/src/components/SessionCard.tsx
git commit -m "feat: add session card component with type badges and selection state"
```

---

### Task 9: Landing Page

**Files:**
- Create: `app/src/pages/Landing.tsx`
- Modify: `app/src/App.tsx`

- [ ] **Step 1: Create Landing page**

Create `app/src/pages/Landing.tsx`:

```tsx
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          AI Engineer Europe 2026
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 mb-1">
          April 8–10, 2026 · London, UK
        </p>
        <p className="text-gray-400 dark:text-gray-500 mb-8">
          Build your personal conference schedule by stepping through each time
          slot and picking the sessions you want to attend.
        </p>
        <Link
          to="/build"
          className="inline-block px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors"
        >
          Start Building Schedule
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Wire up Landing in App.tsx**

Replace `app/src/App.tsx` with:

```tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";

function Placeholder({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold">{name}</h1>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/build" element={<Placeholder name="Wizard" />} />
        <Route path="/summary" element={<Placeholder name="Summary" />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 3: Verify in browser**

Run `npm run dev`, visit `http://localhost:5173`. Should see the landing page. Clicking "Start Building Schedule" navigates to `/build`.

- [ ] **Step 4: Commit**

```bash
git add app/src/pages/Landing.tsx app/src/App.tsx
git commit -m "feat: add landing page with conference info and start button"
```

---

### Task 10: Wizard Page

**Files:**
- Create: `app/src/pages/Wizard.tsx`
- Modify: `app/src/App.tsx`

- [ ] **Step 1: Create Wizard page**

Create `app/src/pages/Wizard.tsx`:

```tsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWizard } from "../hooks/useWizard";
import { groupSessions } from "../data/groupSessions";
import sessionsData from "../data/sessions-sorted.json";
import type { SessionData } from "../types";
import SessionCard from "../components/SessionCard";
import ProgressBar from "../components/ProgressBar";
import ThemeToggle from "../components/ThemeToggle";

const data = sessionsData as SessionData;
const groups = groupSessions(data.sessions);

export default function Wizard() {
  const navigate = useNavigate();
  const wizard = useWizard(groups);

  useEffect(() => {
    if (wizard.isComplete) {
      navigate("/summary", {
        state: {
          selections: Array.from(wizard.selections.entries()),
          skipped: Array.from(wizard.skipped),
        },
      });
    }
  }, [wizard.isComplete, wizard.selections, wizard.skipped, navigate]);

  if (wizard.isComplete) return null;

  const group = groups[wizard.currentStep];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <h1 className="text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
            Schedule Builder
          </h1>
          <div className="flex-1">
            <ProgressBar current={wizard.currentStep} total={wizard.totalSteps} />
          </div>
          <button
            onClick={wizard.restart}
            className="text-sm text-red-400 hover:text-red-300 transition-colors whitespace-nowrap"
          >
            Restart
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {group.day}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {group.timeRange} · {group.sessions.length} session
              {group.sessions.length !== 1 ? "s" : ""} available
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {group.sessions.map((session, i) => (
              <SessionCard
                key={i}
                session={session}
                selected={wizard.currentSelection === session}
                onClick={() => wizard.selectSession(session)}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Footer nav */}
      <footer className="sticky bottom-0 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-t border-gray-200 dark:border-gray-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex justify-between">
          <button
            onClick={wizard.goBack}
            disabled={wizard.currentStep === 0}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-colors bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Back
          </button>
          <div className="flex gap-3">
            <button
              onClick={wizard.skip}
              className="px-5 py-2 rounded-lg text-sm font-medium transition-colors bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              Skip
            </button>
            <button
              onClick={wizard.next}
              disabled={!wizard.currentSelection}
              className="px-5 py-2 rounded-lg text-sm font-medium transition-colors bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
```

- [ ] **Step 2: Wire up Wizard in App.tsx**

Replace `app/src/App.tsx` with:

```tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Wizard from "./pages/Wizard";

function Placeholder({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold">{name}</h1>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/build" element={<Wizard />} />
        <Route path="/summary" element={<Placeholder name="Summary" />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 3: Verify in browser**

Run `npm run dev`, navigate to `/build`. Should see:
- Header with progress bar, restart button, theme toggle
- First time slot group with session cards
- Clicking a card highlights it
- Next/Skip/Back buttons work
- Restart returns to step 0

- [ ] **Step 4: Commit**

```bash
git add app/src/pages/Wizard.tsx app/src/App.tsx
git commit -m "feat: add wizard page with stepper, session cards, and navigation"
```

---

### Task 11: Summary Page with Download

**Files:**
- Create: `app/src/pages/Summary.tsx`
- Modify: `app/src/App.tsx`

- [ ] **Step 1: Create Summary page**

Create `app/src/pages/Summary.tsx`:

```tsx
import { useLocation, useNavigate, Link } from "react-router-dom";
import { groupSessions } from "../data/groupSessions";
import { generateMarkdown, getDisplayTitle } from "../utils/generateMarkdown";
import sessionsData from "../data/sessions-sorted.json";
import type { Session, SessionData } from "../types";
import ThemeToggle from "../components/ThemeToggle";

const data = sessionsData as SessionData;
const groups = groupSessions(data.sessions);

export default function Summary() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as {
    selections: [number, Session][];
    skipped: number[];
  } | null;

  if (!state) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <p className="text-gray-400 mb-4">No schedule data found.</p>
        <Link to="/" className="text-indigo-400 hover:text-indigo-300">
          Start over
        </Link>
      </div>
    );
  }

  const selections = new Map<number, Session>(state.selections);
  const skipped = new Set<number>(state.skipped);

  const markdown = generateMarkdown(groups, selections, skipped);

  function download() {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-schedule.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  // Group entries by day for the visual preview
  const dayMap = new Map<string, { groupIndex: number }[]>();
  groups.forEach((g, i) => {
    const list = dayMap.get(g.day) ?? [];
    list.push({ groupIndex: i });
    dayMap.set(g.day, list);
  });

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <h1 className="text-sm font-semibold text-gray-900 dark:text-white">
            Your Schedule
          </h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="text-sm text-gray-400 hover:text-gray-300 transition-colors"
            >
              Start Over
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-6">
        <div className="max-w-3xl mx-auto">
          {Array.from(dayMap.entries()).map(([day, entries]) => (
            <div key={day} className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                {day}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-gray-500 dark:text-gray-400">
                      <th className="py-2 pr-4 font-medium">Time</th>
                      <th className="py-2 pr-4 font-medium">Session</th>
                      <th className="py-2 pr-4 font-medium">Room</th>
                      <th className="py-2 font-medium">Speakers</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map(({ groupIndex }) => {
                      const group = groups[groupIndex];
                      const session = selections.get(groupIndex);
                      const isSkipped = skipped.has(groupIndex);

                      if (!session && !isSkipped) return null;

                      return (
                        <tr
                          key={groupIndex}
                          className="border-b border-gray-100 dark:border-gray-800"
                        >
                          <td className="py-2 pr-4 whitespace-nowrap text-gray-700 dark:text-gray-300">
                            {group.timeRange}
                          </td>
                          {isSkipped ? (
                            <>
                              <td className="py-2 pr-4 italic text-gray-400">
                                (skipped)
                              </td>
                              <td className="py-2 pr-4 text-gray-400">—</td>
                              <td className="py-2 text-gray-400">—</td>
                            </>
                          ) : (
                            <>
                              <td className="py-2 pr-4 text-gray-900 dark:text-gray-100">
                                {getDisplayTitle(session!)}
                              </td>
                              <td className="py-2 pr-4 text-gray-700 dark:text-gray-300">
                                {session!.room}
                              </td>
                              <td className="py-2 text-gray-700 dark:text-gray-300">
                                {session!.speakers.join(", ") || "—"}
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="sticky bottom-0 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-t border-gray-200 dark:border-gray-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex justify-center">
          <button
            onClick={download}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors"
          >
            Download my-schedule.md
          </button>
        </div>
      </footer>
    </div>
  );
}
```

- [ ] **Step 2: Wire up Summary in App.tsx**

Replace `app/src/App.tsx` with:

```tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Wizard from "./pages/Wizard";
import Summary from "./pages/Summary";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/build" element={<Wizard />} />
        <Route path="/summary" element={<Summary />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 3: Verify full flow in browser**

Run `npm run dev`. Walk through the entire flow:
1. Landing → click "Start Building Schedule"
2. Step through a few sessions, select some, skip some, use back button
3. Complete all steps → should navigate to `/summary`
4. Verify the schedule table shows selections and skipped slots
5. Click "Download my-schedule.md" → verify file downloads with correct content

- [ ] **Step 4: Commit**

```bash
git add app/src/pages/Summary.tsx app/src/App.tsx
git commit -m "feat: add summary page with schedule preview and markdown download"
```

---

### Task 12: Polish and Light Mode Styles

**Files:**
- Modify: `app/src/index.css`
- Modify: `app/index.html`

- [ ] **Step 1: Add base styles and light mode support**

Replace `app/src/index.css` with:

```css
@import "tailwindcss";

html {
  font-family: Inter, system-ui, -apple-system, sans-serif;
}

body {
  @apply bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100;
}
```

- [ ] **Step 2: Update index.html body classes**

In `app/index.html`, change the `<body>` tag to remove hardcoded dark colors since they're now in CSS:

```html
<body class="min-h-screen">
```

- [ ] **Step 3: Verify both themes in browser**

Run `npm run dev`. Toggle between dark and light mode. Verify:
- All text is readable in both modes
- Card borders, backgrounds, and badges look correct
- Header and footer backdrop blur works in both modes
- Progress bar colors work in both modes

- [ ] **Step 4: Commit**

```bash
git add app/src/index.css app/index.html
git commit -m "feat: add base styles with Inter font and light mode support"
```

---

### Task 13: Build Verification

**Files:** None (verification only)

- [ ] **Step 1: Run all tests**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npx vitest run
```

Expected: All tests pass.

- [ ] **Step 2: Run production build**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npm run build
```

Expected: Build succeeds, output in `app/dist/`.

- [ ] **Step 3: Preview production build**

```bash
cd /home/dmh2000/projects/ai-engineer/app
npm run preview
```

Expected: App works at the preview URL. Walk through full flow: landing → wizard → summary → download.

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "chore: verify build and tests pass"
```
