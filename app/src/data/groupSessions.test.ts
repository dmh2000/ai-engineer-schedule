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
