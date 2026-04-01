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
