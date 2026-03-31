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
function formatMinutes(minutes: number, includeAmPm = true): string {
  let h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const amPm = h >= 12 ? "pm" : "am";

  if (h > 12) h -= 12;
  if (h === 0) h = 12;

  const suffix = includeAmPm ? amPm : "";
  return m === 0 ? `${h}:00${suffix}` : `${h}:${m.toString().padStart(2, "0")}${suffix}`;
}

/**
 * Format a time range from start/end minutes, omitting am/pm from start if it matches end.
 */
function formatTimeRange(startMinutes: number, endMinutes: number): string {
  const startAmPm = startMinutes < 12 * 60 ? "am" : "pm";
  const endAmPm = endMinutes < 12 * 60 ? "am" : "pm";
  const startStr = formatMinutes(startMinutes, startAmPm !== endAmPm);
  const endStr = formatMinutes(endMinutes, true);
  return `${startStr}-${endStr}`;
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
        timeRange: formatTimeRange(currentParsed.startMinutes, currentParsed.endMinutes),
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
    timeRange: formatTimeRange(currentParsed.startMinutes, currentParsed.endMinutes),
    sessions: currentSessions,
  });

  return groups;
}
