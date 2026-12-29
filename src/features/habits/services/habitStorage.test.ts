import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Habit } from "../types/habit";
import { clearHabits, getHabits, isHabitArray, saveHabits } from "./habitStorage";

const sampleHabit: Habit = {
  id: "habit-1",
  name: "Read",
  createdAt: "2024-05-01",
  completedDates: ["2024-05-02"],
};

describe("habitStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("returns an empty list when there is no saved data", () => {
    expect(getHabits()).toEqual([]);
  });

  it("saves and loads valid habits", () => {
    expect(saveHabits([sampleHabit])).toBe(true);
    expect(getHabits()).toEqual([sampleHabit]);
  });

  it("rejects malformed JSON and invalid habit structures", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    window.localStorage.setItem("habit-tracker:habits:v1", "{");
    expect(getHabits()).toEqual([]);

    window.localStorage.setItem(
      "habit-tracker:habits:v1",
      JSON.stringify([{ ...sampleHabit, completedDates: [12] }]),
    );
    expect(getHabits()).toEqual([]);
    expect(consoleError).toHaveBeenCalledTimes(2);
  });

  it("removes only the habit tracker key", () => {
    window.localStorage.setItem("keep-me", "value");
    saveHabits([sampleHabit]);

    expect(clearHabits()).toBe(true);
    expect(window.localStorage.getItem("keep-me")).toBe("value");
    expect(getHabits()).toEqual([]);
  });

  it("validates whole imported habit arrays", () => {
    expect(isHabitArray([sampleHabit])).toBe(true);
    expect(
      isHabitArray([
        {
          ...sampleHabit,
          activeDays: [1, 3, 5],
          weeklyTarget: 2,
          category: "Study",
          reminderTime: "08:30",
          archivedAt: "2024-05-03",
          scheduleStartsAt: "2024-05-03",
          scheduleHistory: [
            { startsAt: "2024-05-03", activeDays: [1, 3, 5] },
          ],
        },
      ]),
    ).toBe(true);
    expect(isHabitArray([sampleHabit, { id: "invalid" }])).toBe(false);
    expect(
      isHabitArray([{ ...sampleHabit, activeDays: [1, 1, 8] }]),
    ).toBe(false);
    expect(
      isHabitArray([{ ...sampleHabit, scheduleStartsAt: "2024-02-31" }]),
    ).toBe(false);
    expect(
      isHabitArray([
        { ...sampleHabit, activeDays: [1, 3], weeklyTarget: 3 },
      ]),
    ).toBe(false);
    expect(
      isHabitArray([{ ...sampleHabit, reminderTime: "25:00" }]),
    ).toBe(false);
    expect(
      isHabitArray([
        {
          ...sampleHabit,
          activeDays: [3],
          scheduleStartsAt: "2024-05-04",
          scheduleHistory: [
            { startsAt: "2024-05-05", activeDays: [3] },
            { startsAt: "2024-05-05", activeDays: [4] },
          ],
        },
      ]),
    ).toBe(false);
    expect(isHabitArray({})).toBe(false);
  });
});
