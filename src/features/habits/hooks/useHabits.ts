import { useEffect, useState } from "react";

import type { Habit, HabitOptions } from "../types/habit";

import { getHabits, saveHabits } from "../services/habitStorage";

import { getTodayDate } from "../../../utils/date";
import {
  getHabitScheduleForDate,
  getHabitScheduleHistory,
  normalizeActiveDays,
  WEEKDAYS,
} from "../utils/schedule";

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>(getHabits);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  function addHabit(name: string, options?: Partial<HabitOptions>) {
    const trimmedName = name.trim();
    const activeDays = options?.activeDays ?? WEEKDAYS.map(({ day }) => day);
    const selectedDays = [...new Set(activeDays)].sort((a, b) => a - b);
    const weeklyTarget = options?.weeklyTarget;
    const category = options?.category?.trim();
    const reminderTime = options?.reminderTime;

    if (
      !trimmedName ||
      selectedDays.length === 0 ||
      selectedDays.some((day) => !Number.isInteger(day) || day < 0 || day > 6) ||
      (weeklyTarget !== undefined &&
        (!Number.isInteger(weeklyTarget) ||
          weeklyTarget < 1 ||
          weeklyTarget > selectedDays.length)) ||
      (category !== undefined && category.length > 50) ||
      (reminderTime !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(reminderTime))
    ) {
      return false;
    }

    const schedule = normalizeActiveDays(selectedDays);
    const createdAt = getTodayDate();
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name: trimmedName,
      createdAt,
      completedDates: [],
      activeDays: schedule,
      scheduleStartsAt: schedule ? createdAt : undefined,
      weeklyTarget,
      category: category || undefined,
      reminderTime: reminderTime || undefined,
    };

    setHabits((currentHabits) => [...currentHabits, newHabit]);
    return true;
  }

  function deleteHabit(id: string) {
    setHabits((currentHabits) =>
      currentHabits.filter((habit) => habit.id !== id),
    );
  }

  function replaceHabits(nextHabits: Habit[]) {
    setHabits(nextHabits);
  }

  function updateHabit(id: string, name: string) {
    const trimmedName = name.trim();

    if (!trimmedName) return;

    setHabits((currentHabits) =>
      currentHabits.map((habit) =>
        habit.id === id ? { ...habit, name: trimmedName } : habit,
      ),
    );
  }

  function updateHabitOptions(id: string, options: HabitOptions) {
    const activeDays = [...new Set(options.activeDays)].sort((a, b) => a - b);
    const category = options.category?.trim();
    if (
      activeDays.length === 0 ||
      activeDays.some((day) => !Number.isInteger(day) || day < 0 || day > 6) ||
      (options.weeklyTarget !== undefined &&
        (!Number.isInteger(options.weeklyTarget) ||
          options.weeklyTarget < 1 ||
          options.weeklyTarget > activeDays.length)) ||
      (category !== undefined && category.length > 50) ||
      (options.reminderTime !== undefined &&
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(options.reminderTime))
    ) {
      return false;
    }

    const today = getTodayDate();
    setHabits((currentHabits) =>
      currentHabits.map((habit) => {
        if (habit.id !== id) {
          return habit;
        }

        const currentDays = getHabitScheduleForDate(habit, today);
        const scheduleChanged =
          activeDays.length !== currentDays.length ||
          activeDays.some((day, index) => day !== currentDays[index]);
        const scheduleHistory = getHabitScheduleHistory(habit);
        const latestPeriod = scheduleHistory[scheduleHistory.length - 1];
        const nextScheduleHistory = scheduleChanged
          ? latestPeriod?.startsAt === today
            ? [
                ...scheduleHistory.slice(0, -1),
                { startsAt: today, activeDays },
              ]
            : [...scheduleHistory, { startsAt: today, activeDays }]
          : habit.scheduleHistory;

        return {
          ...habit,
          activeDays: scheduleChanged ? activeDays : habit.activeDays,
          scheduleStartsAt: scheduleChanged ? today : habit.scheduleStartsAt,
          scheduleHistory: nextScheduleHistory,
          weeklyTarget: options.weeklyTarget,
          category: category || undefined,
          reminderTime: options.reminderTime || undefined,
        };
      }),
    );
    return true;
  }

  function archiveHabit(id: string) {
    setHabits((currentHabits) =>
      currentHabits.map((habit) =>
        habit.id === id ? { ...habit, archivedAt: getTodayDate() } : habit,
      ),
    );
  }

  function restoreHabit(id: string) {
    setHabits((currentHabits) =>
      currentHabits.map((habit) => {
        if (habit.id !== id) {
          return habit;
        }

        return { ...habit, archivedAt: undefined };
      }),
    );
  }

  function toggleHabitCompletion(id: string, date: string = getTodayDate()) {
    setHabits((currentHabits) =>
      currentHabits.map((habit) => {
        if (habit.id !== id) {
          return habit;
        }

        const isCompleted = habit.completedDates.includes(date);
        return {
          ...habit,
          completedDates: isCompleted
            ? habit.completedDates.filter(
                (completedDate) => completedDate !== date,
              )
            : [...habit.completedDates, date],
        };
      }),
    );
  }
  return {
    habits,
    addHabit,
    updateHabit,
    updateHabitOptions,
    deleteHabit,
    archiveHabit,
    restoreHabit,
    replaceHabits,
    toggleHabitCompletion,
  };
}
