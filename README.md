# AI Engineer Europe 2026 — Schedule Builder

Personal schedule builder for [AI Engineer Europe 2026](https://www.ai.engineer/europe) (April 8–10, London).

Step through each time slot, pick the session you want to attend (or skip it), then download your finished schedule as a markdown file.

## Prerequisites

- Node.js 20+
- npm

## Local Development

```bash
cd app
npm install
npm run dev
```

The dev server starts at `http://localhost:5173` with hot module replacement.

> **Note:** In dev mode the app uses the `sessions-sorted.json` already committed in `app/src/data/`. If you have updated `sessions/sessions-sorted.json`, copy it manually before starting the dev server:
>
> ```bash
> cp sessions/sessions-sorted.json app/src/data/sessions-sorted.json
> ```

## Build for Production

```bash
cd app
npm run build       # copies latest session data, then compiles
npm run preview     # serve the built dist/ locally
```

`prebuild` automatically copies `sessions/sessions-sorted.json` → `app/src/data/sessions-sorted.json` before every build, so the production bundle always reflects the latest session data.

Output goes to `app/dist/` and can be deployed as static files.

## Other Commands

```bash
npm run lint            # ESLint
npx vitest run          # Run all tests
npx vitest run src/data/groupSessions.test.ts   # Run a single test file
```

## Session Data

The session data from the ai-engineer site may be updated. You may need to download the 
current data from https://www.ai.engineer/europe/sessions.json and run it throught the sorter. 
Raw session data lives in `sessions/`. To re-sort after edits:

```bash
cd sessions
python sessions.py > sessions-sorted.json
```

Requires Python 3.12 with the virtualenv activated (`source .venv/bin/activate`). The virtualenv is managed by `uv`.

## Examples

`example-my-schedule.md` — sample markdown schedule output from the app.
`example-my-schedule.pdf` — the same schedule exported to PDF manually using the VS Code Markdown PDF extension.
