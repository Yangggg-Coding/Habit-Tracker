import type { Habit } from "../types/habit";

interface HabitListProps {
  habits: Habit[];
  onToggleHabit: (id: string, date?: string) => void;
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function HabitList({ habits, onToggleHabit }: HabitListProps) {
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

      {habits.map((habit, habitIndex) => (
        <div
          className="grid h-8.5 min-w-235 grid-cols-[170px_70px_minmax(700px,1fr)] items-center border-b border-[rgba(23,38,56,0.62)] text-[#bcc8d5]"
          key={habit.id}
        >
          <button
            className="overflow-hidden truncate whitespace-nowrap border-0 bg-transparent px-1.75 text-left text-cell text-[#c7d1dc] cursor-pointer"
            type="button"
            title="Select habit"
          >
            {habit.name}
          </button>
          <span className="pl-1.75 text-caption tracking-[0.5px] text-habit-dim">
            {habitIndex === 0 ? "10m" : habitIndex === 3 ? "1L" : "30m"}
          </span>
          <div className="grid h-full grid-cols-30 items-center pr-1">
            {dates.map((date, dateIndex) => {
              const key = dateKey(date);
              const sampleCompletion =
                habit.id.startsWith("sample-") &&
                (dateIndex + habitIndex * 2) % (habitIndex === 5 ? 4 : 3) !==
                  0 &&
                dateIndex >= 3;
              const isCompleted = habit.id.startsWith("sample-")
                ? sampleCompletion
                : habit.completedDates.includes(key);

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
                  onClick={() => {
                    if (!habit.id.startsWith("sample-")) {
                      onToggleHabit(habit.id, key);
                    }
                  }}
                >
                  {isCompleted ? "✓" : ""}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
