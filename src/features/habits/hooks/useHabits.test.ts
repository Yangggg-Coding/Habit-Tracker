import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Habit } from "../types/habit";
import { useHabits } from "./useHabits";
import { getTodayDate } from "../../../utils/date";

const originalHabit: Habit = {
  id: "habit-1",
  name: "Read",
  createdAt: "2024-05-01",
  completedDates: ["2024-05-01"],
};

describe("useHabits", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("toggles a selected date without changing other completion dates", () => {
    window.localStorage.setItem(
      "habit-tracker:habits:v1",
      JSON.stringify([originalHabit]),
    );
    const { result } = renderHook(() => useHabits());

    act(() => result.current.toggleHabitCompletion("habit-1", "2024-05-02"));
    expect(result.current.habits[0].completedDates).toEqual([
      "2024-05-01",
      "2024-05-02",
    ]);

    act(() => result.current.toggleHabitCompletion("habit-1", "2024-05-01"));
    expect(result.current.habits[0].completedDates).toEqual(["2024-05-02"]);
  });

  it("does not toggle a different habit", () => {
    window.localStorage.setItem(
      "habit-tracker:habits:v1",
      JSON.stringify([originalHabit]),
    );
    const { result } = renderHook(() => useHabits());

    act(() => result.current.toggleHabitCompletion("missing", "2024-05-02"));

    expect(result.current.habits).toEqual([originalHabit]);
  });

  it("starts a changed schedule today and preserves existing completions", () => {
    window.localStorage.setItem(
      "habit-tracker:habits:v1",
      JSON.stringify([originalHabit]),
    );
    const { result } = renderHook(() => useHabits());

    act(() =>
      result.current.updateHabitOptions("habit-1", {
        activeDays: [1, 3, 5],
        category: "Health",
        reminderTime: "08:30",
        weeklyTarget: 2,
      }),
    );

    expect(result.current.habits[0]).toMatchObject({
      activeDays: [1, 3, 5],
      scheduleStartsAt: getTodayDate(),
      scheduleHistory: [{ startsAt: getTodayDate(), activeDays: [1, 3, 5] }],
      category: "Health",
      reminderTime: "08:30",
      weeklyTarget: 2,
      completedDates: originalHabit.completedDates,
    });
  });

  it("replaces a schedule change made earlier the same day", () => {
    window.localStorage.setItem(
      "habit-tracker:habits:v1",
      JSON.stringify([originalHabit]),
    );
    const { result } = renderHook(() => useHabits());

    act(() =>
      result.current.updateHabitOptions("habit-1", {
        activeDays: [1, 3],
      }),
    );
    act(() =>
      result.current.updateHabitOptions("habit-1", {
        activeDays: [5],
      }),
    );

    expect(result.current.habits[0].scheduleHistory).toEqual([
      { startsAt: getTodayDate(), activeDays: [5] },
    ]);
  });

  it("adds a habit with its selected weekdays", () => {
    const newHabitId = "00000000-0000-4000-8000-000000000001";
    vi.spyOn(crypto, "randomUUID").mockReturnValue(newHabitId);
    const { result } = renderHook(() => useHabits());

    act(() =>
      result.current.addHabit("Walk", {
        activeDays: [1, 3, 5],
        category: "Movement",
        reminderTime: "07:00",
        weeklyTarget: 3,
      }),
    );

    expect(result.current.habits[0]).toMatchObject({
      id: newHabitId,
      name: "Walk",
      activeDays: [1, 3, 5],
      category: "Movement",
      reminderTime: "07:00",
      weeklyTarget: 3,
    });
  });

  it("archives and restores a habit without removing its check-ins", () => {
    window.localStorage.setItem(
      "habit-tracker:habits:v1",
      JSON.stringify([originalHabit]),
    );
    const { result } = renderHook(() => useHabits());

    act(() => result.current.archiveHabit("habit-1"));
    expect(result.current.habits[0].archivedAt).toBe(getTodayDate());

    act(() => result.current.restoreHabit("habit-1"));
    expect(result.current.habits[0].archivedAt).toBeUndefined();
    expect(result.current.habits[0].completedDates).toEqual(
      originalHabit.completedDates,
    );
  });
});
