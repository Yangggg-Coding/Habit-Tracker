import { useState } from "react";
import type { Habit } from "../types/habit";
import { getTodayDate } from "../../../utils/date";
import { isHabitScheduledOnDateKey } from "../utils/schedule";

interface HabitPrintViewProps {
  habits: Habit[];
}

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function HabitPrintView({ habits }: HabitPrintViewProps) {
  const today = getTodayDate();
  const currentMonth = today.slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [yearText, monthText] = selectedMonth.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const daysInMonth = new Date(year, month, 0).getDate();
  const dates = Array.from({ length: daysInMonth }, (_, index) => {
    const key = dateKey(year, month, index + 1);
    return { day: index + 1, key, isPastOrToday: key <= today };
  });
  const habitRows = habits.map((habit) => {
    const eligibleDates = dates.filter(
      (date) =>
        date.isPastOrToday &&
        date.key >= habit.createdAt &&
        isHabitScheduledOnDateKey(habit, date.key),
    );
    const completedDates = new Set(
      eligibleDates
        .filter((date) => habit.completedDates.includes(date.key))
        .map((date) => date.key),
    );

    return {
      habit,
      eligibleCount: eligibleDates.length,
      completedCount: completedDates.size,
      completedDates,
    };
  });
  const possibleCheckIns = habitRows.reduce(
    (total, row) => total + row.eligibleCount,
    0,
  );
  const completedCheckIns = habitRows.reduce(
    (total, row) => total + row.completedCount,
    0,
  );
  const completionRate = possibleCheckIns
    ? Math.round((completedCheckIns / possibleCheckIns) * 100)
    : 0;
  const monthLabel = new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  function updateMonth(value: string) {
    if (/^\d{4}-\d{2}$/.test(value) && value <= currentMonth) {
      setSelectedMonth(value);
    }
  }

  return (
    <section
      className="habit-print-report border border-habit-grid bg-habit-panel-soft/50 p-3"
      aria-label="Monthly habit report"
    >
      <div className="print-hidden mb-4 flex flex-wrap items-end justify-between gap-3">
        <label className="flex flex-col gap-1 text-caption tracking-[0.8px] text-habit-dim">
          REPORT MONTH
          <input
            className="border border-habit-check-border bg-[#091018] px-2 py-1 text-meta text-[#d7e3ed]"
            type="month"
            aria-label="Report month"
            value={selectedMonth}
            max={currentMonth}
            onChange={(event) => updateMonth(event.target.value)}
          />
        </label>
        <button
          className="cursor-pointer border border-habit-check-border bg-[#173344] px-3 py-1.75 text-caption text-[#b8d5e1]"
          type="button"
          onClick={() => window.print()}
        >
          Open print preview
        </button>
      </div>

      <header className="mb-3 border-b border-habit-grid pb-2">
        <p className="m-0 text-caption tracking-[1.4px] text-habit-dim">
          HABIT TRACKER · MONTHLY REPORT
        </p>
        <h2 className="mb-0 mt-1 text-cell font-medium text-habit-heading">
          {monthLabel}
        </h2>
      </header>

      <dl className="mb-3 grid grid-cols-3 gap-2 text-caption">
        <div className="border border-habit-grid p-2">
          <dt className="text-habit-dim">HABITS</dt>
          <dd className="mb-0 mt-1 text-meta text-habit-cyan">{habits.length}</dd>
        </div>
        <div className="border border-habit-grid p-2">
          <dt className="text-habit-dim">CHECK-INS</dt>
          <dd className="mb-0 mt-1 text-meta text-habit-cyan">
            {completedCheckIns} / {possibleCheckIns}
          </dd>
        </div>
        <div className="border border-habit-grid p-2">
          <dt className="text-habit-dim">COMPLETION RATE</dt>
          <dd className="mb-0 mt-1 text-meta text-habit-cyan">
            {completionRate}%
          </dd>
        </div>
      </dl>

      {habits.length === 0 ? (
        <p className="m-0 py-5 text-center text-meta text-habit-muted">
          No habits to include in this report.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="habit-print-table text-[10px] text-habit-ink">
            <thead>
              <tr>
                <th scope="col">HABIT</th>
                <th scope="col">WEEKLY GOAL</th>
                <th scope="col">CATEGORY</th>
                {dates.map((date) => (
                  <th scope="col" key={date.key}>
                    {date.day}
                  </th>
                ))}
                <th scope="col">DONE</th>
              </tr>
            </thead>
            <tbody>
              {habitRows.map((row) => (
                <tr key={row.habit.id}>
                  <th scope="row" title={row.habit.name}>
                    {row.habit.name}
                  </th>
                  <td>
                    {row.habit.weeklyTarget
                      ? `${row.habit.weeklyTarget}/week`
                      : "—"}
                  </td>
                  <td>{row.habit.category ?? "—"}</td>
                  {dates.map((date) => {
                      const isEligible =
                        date.isPastOrToday &&
                        date.key >= row.habit.createdAt &&
                        isHabitScheduledOnDateKey(row.habit, date.key);
                    const isCompleted = row.completedDates.has(date.key);

                    return (
                      <td
                        key={date.key}
                        aria-label={`${row.habit.name}, day ${date.day}: ${
                          isCompleted
                            ? "completed"
                            : isEligible
                              ? "not completed"
                              : "not tracked"
                        }`}
                      >
                        {isCompleted ? "✓" : ""}
                      </td>
                    );
                  })}
                  <td>
                    {row.completedCount}/{row.eligibleCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
