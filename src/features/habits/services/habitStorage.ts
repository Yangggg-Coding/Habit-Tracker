
import type { Habit, HabitSchedulePeriod } from "../types/habit";

// A unique key for storing habits in the browser.
const STORAGE_KEY = "habit-tracker:habits:v1";

function isDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return (
    Number.isFinite(timestamp) &&
    new Date(timestamp).toISOString().slice(0, 10) === value
  );
}

function isActiveDays(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 7 &&
    value.every(
      (day: unknown) =>
        typeof day === "number" &&
        Number.isInteger(day) &&
        day >= 0 &&
        day <= 6,
    ) &&
    new Set(value).size === value.length
  );
}

function isScheduleHistory(value: unknown): value is HabitSchedulePeriod[] {
  if (!Array.isArray(value) || value.length === 0) {
    return false;
  }

  let previousStart = "";
  return value.every((entry: unknown) => {
    if (
      typeof entry !== "object" ||
      entry === null ||
      !("startsAt" in entry) ||
      !("activeDays" in entry) ||
      !isDateKey(entry.startsAt) ||
      !isActiveDays(entry.activeDays) ||
      entry.startsAt <= previousStart
    ) {
      return false;
    }

    previousStart = entry.startsAt;
    return true;
  });
}

// Check whether stored data has the correct Habit structure.
function isHabit(value: unknown): value is Habit {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const habit = value as Record<string, unknown>;
  const activeDays = habit.activeDays;
  const scheduleHistory = habit.scheduleHistory;
  const isValidActiveDays =
    activeDays === undefined || isActiveDays(activeDays);
  const isValidScheduleHistory =
    scheduleHistory === undefined || isScheduleHistory(scheduleHistory);
  const lastSchedule =
    isScheduleHistory(scheduleHistory) &&
    scheduleHistory[scheduleHistory.length - 1];
  const isCurrentScheduleConsistent =
    !lastSchedule ||
    (Array.isArray(activeDays) &&
      habit.scheduleStartsAt === lastSchedule.startsAt &&
      activeDays.length === lastSchedule.activeDays.length &&
      activeDays.every(
        (day: unknown, index: number) => day === lastSchedule.activeDays[index],
      ));
  const isValidWeeklyTarget =
    habit.weeklyTarget === undefined ||
    (typeof habit.weeklyTarget === "number" &&
      Number.isInteger(habit.weeklyTarget) &&
      habit.weeklyTarget >= 1 &&
      habit.weeklyTarget <=
        (Array.isArray(activeDays) ? activeDays.length : 7));
  const isValidCategory =
    habit.category === undefined ||
    (typeof habit.category === "string" && habit.category.length <= 50);
  const isValidReminderTime =
    habit.reminderTime === undefined ||
    (typeof habit.reminderTime === "string" &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(habit.reminderTime));

  return (
    typeof habit.id === "string" &&
    typeof habit.name === "string" &&
    typeof habit.createdAt === "string" &&
    (habit.scheduleStartsAt === undefined ||
      isDateKey(habit.scheduleStartsAt)) &&
    (habit.archivedAt === undefined || isDateKey(habit.archivedAt)) &&
    isValidActiveDays &&
    isValidScheduleHistory &&
    isCurrentScheduleConsistent &&
    isValidWeeklyTarget &&
    isValidCategory &&
    isValidReminderTime &&
    Array.isArray(habit.completedDates) &&
    habit.completedDates.every(
      (date: unknown) => typeof date === "string"
    )
  );
}

// Check whether the entire stored value is a valid Habit array.
export function isHabitArray(value: unknown): value is Habit[] {
  return Array.isArray(value) && value.every(isHabit);
}

// Get all habits from LocalStorage.
export function getHabits(): Habit[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const storedHabits = window.localStorage.getItem(STORAGE_KEY);

    // No saved habits yet.
    if (storedHabits === null) {
      return [];
    }

    const parsedData: unknown = JSON.parse(storedHabits);

    // Make sure the data matches our Habit interface.
    if (!isHabitArray(parsedData)) {
      console.error("Invalid habit data in LocalStorage.");
      return [];
    }

    return parsedData;
  } catch (error) {
    console.error("Failed to load habits:", error);
    return [];
  }
}

// Save all habits to LocalStorage.
export function saveHabits(habits: Habit[]): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(habits)
    );

    return true;
  } catch (error) {
    console.error("Failed to save habits:", error);
    return false;
  }
}

// Remove only the Habit Tracker data.
export function clearHabits(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error("Failed to clear habits:", error);
    return false;
  }
}
