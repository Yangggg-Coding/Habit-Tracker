import { describe, expect, it } from "vitest";
import type { Habit } from "../features/habits/types/habit";
import { getHabitInsights } from "./habitInsights";

function habit(
  completedDates: string[],
  createdAt = "2024-01-01",
  id = "habit-1",
): Habit {
  return { id, name: id, createdAt, completedDates };
}

describe("getHabitInsights", () => {
  it("calculates current and longest streaks, ignoring future and invalid dates", () => {
    const insights = getHabitInsights(
      [
        habit([
          "2024-05-01",
          "2024-05-02",
          "2024-05-04",
          "2024-05-05",
          "2024-05-06",
          "2024-05-07",
          "2024-05-08",
          "2024-02-31",
          "2024-05-09",
        ]),
      ],
      new Date(2024, 4, 8),
    );

    expect(insights.habits[0]).toMatchObject({
      currentStreak: 5,
      longestStreak: 5,
    });
  });

  it("ends a current streak yesterday if today is unchecked", () => {
    const insights = getHabitInsights(
      [habit(["2024-05-06", "2024-05-07"])],
      new Date(2024, 4, 8),
    );

    expect(insights.habits[0].currentStreak).toBe(2);
  });

  it("counts eligible days and misses from habit creation through yesterday", () => {
    const insights = getHabitInsights(
      [
        habit(
          ["2024-05-02", "2024-05-02", "2024-05-04", "2024-05-09"],
          "2024-05-02",
        ),
      ],
      new Date(2024, 4, 5),
    );

    expect(insights).toMatchObject({
      monthlyRate: 50,
      monthlyCompletions: 2,
      monthlyMisses: 1,
    });
    expect(insights.habits[0]).toMatchObject({
      monthlyRate: 50,
      monthlyCompletions: 2,
      monthlyMisses: 1,
    });
  });

  it("counts streaks and misses only on scheduled weekdays", () => {
    const scheduledHabit: Habit = {
      id: "weekday-habit",
      name: "Weekday habit",
      createdAt: "2024-05-06",
      completedDates: [
        "2024-05-06",
        "2024-05-07",
        "2024-05-10",
        "2024-05-13",
      ],
      activeDays: [1, 3, 5],
      scheduleStartsAt: "2024-05-06",
    };

    const insights = getHabitInsights(
      [scheduledHabit],
      new Date(2024, 4, 14),
    );

    expect(insights.habits[0]).toMatchObject({
      currentStreak: 2,
      longestStreak: 2,
      monthlyRate: 75,
      monthlyCompletions: 3,
      monthlyMisses: 1,
      weeklyCompletions: 1,
    });
  });

  it("returns an empty result without a most-consistent habit", () => {
    expect(getHabitInsights([], new Date(2024, 4, 8))).toMatchObject({
      habits: [],
      monthlyRate: 0,
      monthlyCompletions: 0,
      monthlyMisses: 0,
      mostConsistent: null,
    });
  });
});
