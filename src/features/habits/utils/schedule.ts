import type { Habit, HabitSchedulePeriod } from "../types/habit";

export const WEEKDAYS = [
  { day: 0, short: "Sun", label: "Sunday" },
  { day: 1, short: "Mon", label: "Monday" },
  { day: 2, short: "Tue", label: "Tuesday" },
  { day: 3, short: "Wed", label: "Wednesday" },
  { day: 4, short: "Thu", label: "Thursday" },
  { day: 5, short: "Fri", label: "Friday" },
  { day: 6, short: "Sat", label: "Saturday" },
] as const;

const EVERY_DAY = WEEKDAYS.map(({ day }) => day);

export function getHabitScheduleHistory(
  habit: Habit,
): HabitSchedulePeriod[] {
  if (habit.scheduleHistory) {
    return habit.scheduleHistory;
  }

  return habit.activeDays
    ? [
        {
          startsAt: habit.scheduleStartsAt ?? habit.createdAt,
          activeDays: habit.activeDays,
        },
      ]
    : [];
}

function getActiveDaysForDateKey(habit: Habit, key: string): number[] {
  let activeDays: number[] = EVERY_DAY;
  for (const period of getHabitScheduleHistory(habit)) {
    if (period.startsAt > key) {
      break;
    }
    activeDays = period.activeDays;
  }
  return activeDays;
}

export function isHabitScheduledOnDateKey(habit: Habit, key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) {
    return false;
  }

  const [year, month, day] = key.split("-").map(Number);
  if (!year || !month || !day) {
    return false;
  }
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false;
  }

  return getActiveDaysForDateKey(habit, key).includes(date.getDay());
}

export function getHabitScheduleForDate(
  habit: Habit,
  dateKey: string,
): number[] {
  return getActiveDaysForDateKey(habit, dateKey);
}

export function normalizeActiveDays(activeDays: number[]): number[] | undefined {
  const uniqueDays = [...new Set(activeDays)].sort((a, b) => a - b);
  return uniqueDays.length === WEEKDAYS.length ? undefined : uniqueDays;
}

export function getHabitScheduleLabel(habit: Habit, dateKey: string): string {
  const activeDays = getHabitScheduleForDate(habit, dateKey);
  if (activeDays.length === WEEKDAYS.length) {
    return "Every day";
  }

  return WEEKDAYS.filter(({ day }) => activeDays.includes(day))
    .map(({ short }) => short)
    .join(", ");
}
