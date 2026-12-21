import { useState } from "react";
import type { Habit } from "../types/habit";

interface HabitListProps {
  habits: Habit[];
  onDeleteHabit: (id: string) => void;
  onToggleHabit: (id: string, date?: string) => void;
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function HabitList({
  habits,
  onDeleteHabit,
  onToggleHabit,
}: HabitListProps) {
  const [habitToRemove, setHabitToRemove] = useState<Habit | null>(null);
  const today = new Date();
  const dates = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (29 - index));
    return date;
  });
  const monthLabel = today.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

  return (
    <div className="overflow-x-auto pt-1.75">
      <div className="grid h-8.5 min-w-235 grid-cols-[170px_70px_minmax(700px,1fr)] items-center border-b border-habit-grid text-caption tracking-[1.1px] text-habit-dim">
        <div className="pl-1.75">HABIT</div>
        <div className="pl-1.75">GOAL</div>
        <div className="grid grid-cols-[54px_1fr] items-center pr-1">
          <span>{monthLabel}</span>
          <div className="grid grid-cols-30 items-center text-center">
            {dates.map((date) => (
              <b
                className="text-[9px] font-normal tracking-normal text-habit-dim"
                key={dateKey(date)}
              >
                {date.getDate()}
              </b>
            ))}
          </div>
        </div>
      </div>

      {habits.map((habit) => (
        <div
          className="grid h-8.5 min-w-235 grid-cols-[170px_70px_minmax(700px,1fr)] items-center border-b border-[rgba(23,38,56,0.62)] text-[#bcc8d5]"
          key={habit.id}
        >
          <div className="flex min-w-0 items-center pr-1">
            <span className="min-w-0 flex-1 truncate px-1.75 text-cell text-[#c7d1dc]">
              {habit.name}
            </span>
            <button
              className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-xs border border-habit-check-border bg-[#173344] p-0 text-caption text-[#d98a84]"
              type="button"
              title={`Remove ${habit.name}`}
              aria-label={`Remove ${habit.name}`}
              onClick={() => setHabitToRemove(habit)}
            >
              ×
            </button>
          </div>
          <span className="pl-1.75 text-caption tracking-[0.5px] text-habit-dim">
            DAILY
          </span>
          <div className="grid h-full grid-cols-30 items-center pr-1">
            {dates.map((date) => {
              const key = dateKey(date);
              const isCompleted = habit.completedDates.includes(key);

              return (
                <button
                  type="button"
                  key={key}
                  className={`grid h-3 w-3 place-items-center justify-self-center rounded-xs border p-0 text-[9px] leading-2.5 cursor-pointer ${
                    isCompleted
                      ? "border-habit-cyan-bright bg-habit-cyan-fill text-habit-cyan-light shadow-check"
                      : "border-habit-check-border bg-habit-check text-[#061018]"
                  }`}
                  aria-label={`${habit.name} ${date.toLocaleDateString()}`}
                  onClick={() => onToggleHabit(habit.id, key)}
                >
                  {isCompleted ? "✓" : ""}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {habitToRemove && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#061018]/75 px-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setHabitToRemove(null);
            }
          }}
        >
          <div
            className="w-full max-w-sm border border-habit-border bg-habit-panel p-4 shadow-terminal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-habit-title"
          >
            <h2
              id="remove-habit-title"
              className="m-0 text-cell text-[#d7e3ed]"
            >
              Remove habit?
            </h2>
            <p className="mt-2 text-meta text-habit-muted">
              Are you sure you want to remove "{habitToRemove.name}"?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="cursor-pointer border border-habit-check-border bg-[#173344] px-3 py-1.75 text-caption text-[#b8d5e1]"
                onClick={() => setHabitToRemove(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="cursor-pointer border border-[#8f4545] bg-[#52282a] px-3 py-1.75 text-caption text-[#ffd0cc]"
                onClick={() => {
                  onDeleteHabit(habitToRemove.id);
                  setHabitToRemove(null);
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
