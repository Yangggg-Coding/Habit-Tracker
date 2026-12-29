import { describe, expect, it } from "vitest";
import type { Habit } from "../types/habit";
import { isHabitScheduledOnDateKey } from "./schedule";

describe("habit schedule history", () => {
  it("uses each saved schedule period without rewriting older periods", () => {
    const habit: Habit = {
      id: "habit-1",
      name: "Exercise",
      createdAt: "2024-01-01",
      completedDates: [],
      activeDays: [5],
      scheduleStartsAt: "2024-01-12",
      scheduleHistory: [
        { startsAt: "2024-01-05", activeDays: [1, 3] },
        { startsAt: "2024-01-12", activeDays: [5] },
      ],
    };

    expect(isHabitScheduledOnDateKey(habit, "2024-01-03")).toBe(true);
    expect(isHabitScheduledOnDateKey(habit, "2024-01-08")).toBe(true);
    expect(isHabitScheduledOnDateKey(habit, "2024-01-09")).toBe(false);
    expect(isHabitScheduledOnDateKey(habit, "2024-01-12")).toBe(true);
    expect(isHabitScheduledOnDateKey(habit, "2024-01-15")).toBe(false);
  });
});
