import { useEffect, useRef } from "react";
import type { Habit } from "../types/habit";
import { getTodayDate } from "../../../utils/date";
import { isHabitScheduledOnDateKey } from "../utils/schedule";

interface ReminderSchedulerProps {
  habits: Habit[];
}

function getLocalTime(date: Date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;
}

export default function ReminderScheduler({
  habits,
}: ReminderSchedulerProps) {
  const notifiedReminders = useRef(new Set<string>());

  useEffect(() => {
    function checkReminders() {
      if (
        !("Notification" in window) ||
        window.Notification.permission !== "granted"
      ) {
        return;
      }

      const now = new Date();
      const today = getTodayDate();
      const currentTime = getLocalTime(now);

      for (const habit of habits) {
        if (
          habit.archivedAt ||
          !habit.reminderTime ||
          habit.completedDates.includes(today) ||
          habit.reminderTime !== currentTime ||
          !isHabitScheduledOnDateKey(habit, today)
        ) {
          continue;
        }

        const key = `${habit.id}:${today}`;
        if (notifiedReminders.current.has(key)) {
          continue;
        }

        try {
          new window.Notification(`Habit reminder: ${habit.name}`, {
            body: "It's time for your scheduled check-in.",
            tag: `habit-reminder-${habit.id}`,
          });
          notifiedReminders.current.add(key);
        } catch (error) {
          console.error(`Failed to show reminder for "${habit.name}":`, error);
        }
      }
    }

    checkReminders();
    const timerId = window.setInterval(checkReminders, 30_000);
    return () => window.clearInterval(timerId);
  }, [habits]);

  return null;
}
