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
