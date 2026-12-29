import { useState } from "react";
import type { Habit } from "../features/habits/types/habit";
import HabitList from "../features/habits/components/HabitList";
import HabitInsightsView from "../features/habits/components/HabitInsightsView";
import HabitPrintView from "../features/habits/components/HabitPrintView";
import TodayHabitList from "../features/habits/components/TodayHabitList";
import WeekdaySelector from "../features/habits/components/WeekdaySelector";
import {
  isHabitScheduledOnDateKey,
  WEEKDAYS,
} from "../features/habits/utils/schedule";

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface HabitTerminalProps {
  habits: Habit[];
  activeRange: string;
  showAddForm: boolean;
  onRangeChange: (range: string) => void;
  onAddFormChange: (visible: boolean) => void;
  onAddHabit: (name: string, activeDays: number[]) => void;
  onUpdateHabit: (id: string, name: string) => void;
  onUpdateSchedule: (id: string, activeDays: number[]) => void;
  onDeleteHabit: (id: string) => void;
  onToggleHabit: (id: string, date?: string) => void;
}

export default function HabitTerminal({
  habits,
  activeRange,
  showAddForm,
  onRangeChange,
  onAddFormChange,
  onAddHabit,
  onUpdateHabit,
  onUpdateSchedule,
  onDeleteHabit,
  onToggleHabit,
}: HabitTerminalProps) {
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitDays, setNewHabitDays] = useState<number[]>(
    WEEKDAYS.map(({ day }) => day),
  );
  const [scheduleError, setScheduleError] = useState(false);
  const today = new Date();
  const todayKey = dateKey(today);
  const monthKey = todayKey.slice(0, 7);
  const eligibleToday = habits.filter((habit) =>
    (!habit.createdAt || habit.createdAt <= todayKey) &&
    isHabitScheduledOnDateKey(habit, todayKey),
  );
  const todayCompletions = eligibleToday.filter((habit) =>
    habit.completedDates.includes(todayKey),
  ).length;
  const dailyCompletion = eligibleToday.length
    ? Math.round((todayCompletions / eligibleToday.length) * 100)
    : 0;
  let weeklyCompletions = 0;
  let weeklyHabitDays = 0;

  for (let daysAgo = 0; daysAgo < 7; daysAgo += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - daysAgo);
    const key = dateKey(date);
    const eligibleHabits = habits.filter(
      (habit) =>
        (!habit.createdAt || habit.createdAt <= key) &&
        isHabitScheduledOnDateKey(habit, key),
    );

    weeklyCompletions += eligibleHabits.filter((habit) =>
      habit.completedDates.includes(key),
    ).length;
    weeklyHabitDays += eligibleHabits.length;
  }

  const weeklyAverage = weeklyHabitDays
    ? Math.round((weeklyCompletions / weeklyHabitDays) * 100)
    : 0;
  const monthlyCompletions = habits.reduce(
    (total, habit) =>
      total +
      habit.completedDates.filter(
        (date) =>
          date.startsWith(monthKey) &&
          date >= habit.createdAt &&
          isHabitScheduledOnDateKey(habit, date),
      ).length,
    0,
  );

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const name = newHabitName.trim();
    if (!name) return;
    if (newHabitDays.length === 0) {
      setScheduleError(true);
      return;
    }
    onAddHabit(name, newHabitDays);
    setNewHabitName("");
    setNewHabitDays(WEEKDAYS.map(({ day }) => day));
    setScheduleError(false);
    onAddFormChange(false);
  }

  return (
    <section
      className="overflow-hidden border border-habit-border bg-habit-panel/76 shadow-terminal"
      aria-label="Habit dashboard"
    >
      <div className="habit-terminal-chrome relative flex h-5.75 items-center border-b border-habit-grid bg-habit-panel-soft/86">
        <div className="flex pl-3" aria-hidden="true">
          <i className="h-1.75 w-1.75 rounded-full bg-[#d25c53] shadow-[13px_0_#c9a24b,26px_0_#4c9b6d]" />
        </div>
        <span className="absolute left-22.5 text-caption tracking-[1.4px] text-habit-dim">
          HABIT TRACKER
        </span>
      </div>

      <div className="px-3.25 pb-2.5 pt-2.75">
        <div
          className="habit-range-nav mb-1.75 flex h-7 items-start gap-0.75 overflow-x-auto border-b border-habit-grid"
          role="group"
          aria-label="Tracking range"
        >
          {["Daily", "Monthly", "Trends", "Print Preview"].map((range) => (
            <button
              key={range}
              className={`h-6.5 min-w-17 cursor-pointer rounded-t-[5px] border-0 text-meta ${
                activeRange === range
                  ? "bg-habit-control text-[#cedaea]"
                  : "bg-transparent text-habit-muted"
              }`}
              aria-pressed={activeRange === range}
              onClick={() => onRangeChange(range)}
              type="button"
            >
              {range}
            </button>
          ))}
        </div>

        {activeRange !== "Print Preview" && (
          <div className="habit-stats grid h-21.5 grid-cols-2 items-start border-b border-habit-grid px-1 pb-1.25 pt-0.75 md:h-15.5 md:grid-cols-4">
            <div className="flex min-w-0 flex-col">
              <small className="mb-1.25 text-caption tracking-[1.2px] text-habit-dim">
                COMPLETED TODAY
              </small>
              <strong className="text-stat leading-none tracking-[0.5px] text-habit-cyan">
                {dailyCompletion}%
              </strong>
            </div>
            <div className="flex min-w-0 flex-col">
              <small className="mb-1.75 text-caption tracking-[1.2px] text-habit-dim">
                7-DAY AVERAGE
              </small>
              <strong className="text-stat leading-none tracking-[0.5px] text-habit-cyan">
                {weeklyAverage}%
              </strong>
            </div>
            <div className="flex min-w-0 flex-col">
              <small className="mb-1.75 text-caption tracking-[1.2px] text-habit-dim">
                COMPLETIONS THIS MONTH
              </small>
              <strong className="text-stat leading-none tracking-[0.5px] text-habit-cyan">
                {monthlyCompletions}
              </strong>
            </div>
            <div className="flex min-w-0 flex-col">
              <small className="mb-1.75 text-caption tracking-[1.2px] text-habit-dim">
                ACTIVE HABITS
              </small>
              <strong className="text-stat leading-none tracking-[0.5px] text-habit-cyan">
                {habits.length}
              </strong>
            </div>
          </div>
        )}

        {activeRange === "Print Preview" ? (
          <HabitPrintView habits={habits} />
        ) : activeRange === "Trends" ? (
          <HabitInsightsView habits={habits} />
        ) : activeRange === "Daily" ? (
          <TodayHabitList
            habits={habits}
            onToggleHabit={onToggleHabit}
          />
        ) : (
          <HabitList
            habits={habits}
            onUpdateHabit={onUpdateHabit}
            onUpdateSchedule={onUpdateSchedule}
            onDeleteHabit={onDeleteHabit}
            onToggleHabit={onToggleHabit}
          />
        )}

        {showAddForm && (
          <form
            className="print-hidden mt-2 space-y-3 border border-[#1d3546] bg-[#0c151e] p-2"
            onSubmit={handleSubmit}
          >
            <input
              autoFocus
              className="min-w-40 flex-1 rounded-xs border border-habit-check-border bg-[#091018] px-2.5 py-2 text-meta text-[#d7e3ed] outline-none"
              value={newHabitName}
              onChange={(event) => setNewHabitName(event.target.value)}
              placeholder="New habit name"
              maxLength={50}
            />
            <WeekdaySelector
              label="CHECK-IN DAYS"
              selectedDays={newHabitDays}
              onChange={(days) => {
                setNewHabitDays(days);
                setScheduleError(false);
              }}
            />
            {scheduleError && (
              <p className="m-0 text-caption text-[#d98a84]" role="alert">
                Choose at least one check-in day.
              </p>
            )}
            <div className="flex justify-end gap-1.5">
              <button
                type="submit"
                className="min-h-10 cursor-pointer border border-habit-check-border bg-[#173344] px-3 text-caption text-[#b8d5e1]"
              >
                Add
              </button>
              <button
                type="button"
                className="min-h-10 cursor-pointer border border-habit-check-border bg-[#173344] px-3 text-caption text-[#b8d5e1]"
                onClick={() => {
                  onAddFormChange(false);
                  setNewHabitDays(WEEKDAYS.map(({ day }) => day));
                  setScheduleError(false);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
