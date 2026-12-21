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
    <div className="overflow-x-auto pt-[7px]">
      <div className="grid h-[30px] min-w-[860px] grid-cols-[146px_64px_minmax(650px,1fr)] items-center border-b border-habit-grid text-[7px] tracking-[1.4px] text-habit-dim">
        <div className="pl-[7px]">HABIT</div>
        <div className="pl-[7px]">GOAL</div>
        <div className="grid grid-cols-[54px_1fr] items-center pr-[4px]">
          <span>{monthLabel}</span>
          <div className="grid grid-cols-[repeat(30,minmax(0,1fr))] items-center text-center">
            {dates.map((date) => (
              <b className="text-[6px] font-normal text-habit-dim" key={dateKey(date)}>{date.getDate()}</b>
            ))}
          </div>
        </div>
      </div>

      {habits.map((habit, habitIndex) => (
        <div className="grid h-[29px] min-w-[860px] grid-cols-[146px_64px_minmax(650px,1fr)] items-center border-b border-[rgba(23,38,56,0.62)] text-[#bcc8d5]" key={habit.id}>
          <button className="overflow-hidden truncate whitespace-nowrap border-0 bg-transparent px-[7px] text-left text-[9px] text-[#c7d1dc] cursor-pointer" type="button" title="Select habit">
            {habit.name}
          </button>
          <span className="pl-[7px] text-[7px] tracking-[1px] text-[#52687a]">
            {habitIndex === 0 ? "10m" : habitIndex === 3 ? "1L" : "30m"}
          </span>
          <div className="grid h-full grid-cols-[repeat(30,minmax(0,1fr))] items-center pr-[4px]">
            {dates.map((date, dateIndex) => {
              const key = dateKey(date);
              const sampleCompletion =
                habit.id.startsWith("sample-") &&
                (dateIndex + habitIndex * 2) % (habitIndex === 5 ? 4 : 3) !== 0 &&
                dateIndex >= 3;
              const isCompleted = habit.id.startsWith("sample-")
                ? sampleCompletion
                : habit.completedDates.includes(key);

              return (
                <button
                  type="button"
                  key={key}
                  className={`grid h-[10px] w-[10px] place-items-center justify-self-center rounded-[2px] border p-0 text-[7px] leading-[8px] cursor-pointer ${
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