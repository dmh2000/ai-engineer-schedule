# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Data and utility scripts for the AI Engineer Europe 2026 conference (April 8-10, London). The repo contains conference session data (`sessions.json`) and a Python script to sort sessions chronologically.

## Development Environment

- Python 3.12 with virtualenv managed by `uv` (`.venv/`)
- Activate: `source .venv/bin/activate`

## Running

```bash
python sessions.py          # Sort sessions.json by day/time, output to stdout
python sessions.py > out.json  # Save sorted output
```

## Architecture

- `sessions.json` — Raw conference session data (168 sessions with day, time, room, type, speakers, and optional title)
- `sessions.py` — Sorts sessions by parsing day strings ("April 8") and time ranges ("3:30-5:30pm"), handling cases where start time lacks am/pm by borrowing from the end time
