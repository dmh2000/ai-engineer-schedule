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
