import type { Habit } from "../types/habit";
import { getTodayDate } from "../../../utils/date";
import { isHabitScheduledOnDateKey } from "../utils/schedule";

interface TodayHabitListProps {
  habits: Habit[];
  onToggleHabit: (id: string, date?: string) => void;
}

export default function TodayHabitList({
  habits,
  onToggleHabit,
}: TodayHabitListProps) {
  const today = getTodayDate();
  const todayHabits = habits.filter(
    (habit) =>
      (!habit.createdAt || habit.createdAt <= today) &&
      isHabitScheduledOnDateKey(habit, today),
  );

  if (todayHabits.length === 0) {
    return (
      <div className="grid min-h-40 place-items-center border-b border-habit-grid px-4 text-center text-meta text-habit-muted">
        No habits are scheduled for today. Adjust a schedule or add a habit to get started.
      </div>
    );
  }

  return (
    <section
      className="border-b border-habit-grid py-2"
      aria-label="Today's check-ins"
    >
      {todayHabits.map((habit) => {
        const isCompleted = habit.completedDates.includes(today);

        return (
          <button
            className="flex min-h-11 w-full cursor-pointer items-center gap-3 border-b border-[rgba(23,38,56,0.62)] px-2 text-left text-cell text-[#c7d1dc] last:border-b-0 hover:bg-habit-panel-soft"
            type="button"
            key={habit.id}
            aria-pressed={isCompleted}
            onClick={() => onToggleHabit(habit.id, today)}
          >
            <span
              aria-hidden="true"
              className={`grid size-4 shrink-0 place-items-center rounded-xs border text-[10px] ${
                isCompleted
                  ? "border-habit-cyan-bright bg-habit-cyan-fill text-habit-cyan-light"
                  : "border-habit-check-border bg-habit-check text-[#061018]"
              }`}
            >
              {isCompleted ? "✓" : ""}
            </span>
            <span className="min-w-0 flex-1 truncate">{habit.name}</span>
            <span className="text-caption tracking-[0.5px] text-habit-dim">
              {isCompleted ? "DONE" : "CHECK IN"}
            </span>
          </button>
        );
      })}
    </section>
  );
}
