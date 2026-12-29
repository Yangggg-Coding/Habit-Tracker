import { useEffect, useState } from "react";

import type { Habit } from "../types/habit";

import { getHabits, saveHabits } from "../services/habitStorage";

import { getTodayDate } from "../../../utils/date";
import { normalizeActiveDays, WEEKDAYS } from "../utils/schedule";

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>(getHabits);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  function addHabit(
    name: string,
    activeDays: number[] = WEEKDAYS.map(({ day }) => day),
  ) {
    const trimmedName = name.trim();

    if (!trimmedName) return;

    const schedule = normalizeActiveDays(activeDays);
    const createdAt = getTodayDate();
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name: trimmedName,
      createdAt,
      completedDates: [],
      activeDays: schedule,
      scheduleStartsAt: schedule ? createdAt : undefined,
    };

    setHabits((currentHabits) => [...currentHabits, newHabit]);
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

  function updateHabitSchedule(id: string, activeDays: number[]) {
    if (activeDays.length === 0) return;

    const schedule = [...new Set(activeDays)].sort((a, b) => a - b);
    setHabits((currentHabits) =>
      currentHabits.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              activeDays: schedule,
              scheduleStartsAt: getTodayDate(),
            }
          : habit,
      ),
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
    updateHabitSchedule,
    deleteHabit,
    replaceHabits,
    toggleHabitCompletion,
  };
}
