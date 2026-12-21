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
    <div className="habit-table">
      <div className="table-head">
        <div className="habit-label">HABIT</div>
        <div className="goal-label">GOAL</div>
        <div className="day-head">
          <span>{monthLabel}</span>
          <div className="day-numbers">
            {dates.map((date) => (
              <b key={dateKey(date)}>{date.getDate()}</b>
            ))}
          </div>
        </div>
      </div>

      {habits.map((habit, habitIndex) => (
        <div className="habit-row" key={habit.id}>
          <button className="habit-name" type="button" title="Select habit">
            {habit.name}
          </button>
          <span className="habit-goal">
            {habitIndex === 0 ? "10m" : habitIndex === 3 ? "1L" : "30m"}
          </span>
          <div className="check-grid">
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
                  className={isCompleted ? "checked" : ""}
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