#!/usr/bin/env python3
"""Sort sessions.json sessions list by day and time, output to stdout."""

import json
import re
import sys
from datetime import datetime


def parse_sort_key(session):
    """Parse day and start time into a datetime for sorting."""
    day = session.get("day", "")
    time_str = session.get("time", "")


    # Parse day (e.g. "April 8")
    try:
        day_dt = datetime.strptime(day + ", 2026", "%B %d, %Y")
    except ValueError:
        return datetime.min


    # Extract start time from range like "3:30-5:30pm" or "9:00-10:20am"
    start_time = time_str.split("-")[0].strip() if time_str else ""
    if not start_time:
        return day_dt


    # If start time lacks am/pm, borrow from end time
    if not re.search(r"[ap]m", start_time, re.IGNORECASE):
        parts = time_str.split("-")
        if len(parts) > 1:
            match = re.search(r"(am|pm)", parts[1], re.IGNORECASE)
            if match:
                start_time += match.group(1)


    # Parse time
    for fmt in ["%I:%M%p", "%I:%M %p", "%I%p"]:
        try:
            t = datetime.strptime(start_time, fmt)
            return day_dt.replace(hour=t.hour, minute=t.minute)
        except ValueError:
            continue

    return day_dt


def main():
    with open("sessions.json") as f:
        data = json.load(f)

    data["sessions"].sort(key=parse_sort_key)

    json.dump(data, sys.stdout, indent=4)
    print()


if __name__ == "__main__":
    main()
