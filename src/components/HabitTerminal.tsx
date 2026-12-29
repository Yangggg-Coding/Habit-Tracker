import { useState } from "react";
import type { Habit, HabitOptions } from "../features/habits/types/habit";
import ArchivedHabitList from "../features/habits/components/ArchivedHabitList";
import HabitList from "../features/habits/components/HabitList";
import HabitInsightsView from "../features/habits/components/HabitInsightsView";
import HabitPrintView from "../features/habits/components/HabitPrintView";
import TodayHabitList from "../features/habits/components/TodayHabitList";
import WeekdaySelector from "../features/habits/components/WeekdaySelector";
import {
  isHabitScheduledOnDateKey,
  WEEKDAYS,
} from "../features/habits/utils/schedule";
import { requestReminderPermission } from "../features/habits/services/reminders";

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface HabitTerminalProps {
  habits: Habit[];
  archivedHabits: Habit[];
  activeRange: string;
  showAddForm: boolean;
  onRangeChange: (range: string) => void;
  onAddFormChange: (visible: boolean) => void;
  onAddHabit: (name: string, options: HabitOptions) => boolean;
  onUpdateHabit: (id: string, name: string) => void;
  onUpdateOptions: (id: string, options: HabitOptions) => boolean;
  onArchiveHabit: (id: string) => void;
  onRestoreHabit: (id: string) => void;
  onDeleteHabit: (id: string) => void;
  onToggleHabit: (id: string, date?: string) => void;
}

export default function HabitTerminal({
  habits,
  archivedHabits,
  activeRange,
  showAddForm,
  onRangeChange,
  onAddFormChange,
  onAddHabit,
  onUpdateHabit,
  onUpdateOptions,
  onArchiveHabit,
  onRestoreHabit,
  onDeleteHabit,
  onToggleHabit,
}: HabitTerminalProps) {
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitDays, setNewHabitDays] = useState<number[]>(
    WEEKDAYS.map(({ day }) => day),
  );
  const [newWeeklyTarget, setNewWeeklyTarget] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newReminderTime, setNewReminderTime] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [formError, setFormError] = useState("");
  const [formNotice, setFormNotice] = useState("");
  const categories = [...new Set(habits.map((habit) => habit.category).filter(
    (category): category is string => Boolean(category),
  ))].sort((a, b) => a.localeCompare(b));
  const visibleHabits = categoryFilter
    ? habits.filter((habit) => habit.category === categoryFilter)
    : habits;
  const today = new Date();
  const todayKey = dateKey(today);
  const monthKey = todayKey.slice(0, 7);
  const eligibleToday = visibleHabits.filter((habit) =>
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
    const eligibleHabits = visibleHabits.filter(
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
  const monthlyCompletions = visibleHabits.reduce(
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

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const name = newHabitName.trim();
    if (!name) return;
    if (newHabitDays.length === 0) {
      setFormError("Choose at least one check-in day.");
      return;
    }

    const weeklyTarget = newWeeklyTarget ? Number(newWeeklyTarget) : undefined;
    if (
      weeklyTarget !== undefined &&
      (!Number.isInteger(weeklyTarget) ||
        weeklyTarget < 1 ||
        weeklyTarget > newHabitDays.length)
    ) {
      setFormError("Weekly target must fit within the selected schedule.");
      return;
    }

    let notice = "";
    if (newReminderTime) {
      try {
        const permission = await requestReminderPermission();
        if (permission === "unsupported") {
          notice = "This browser does not support notification reminders.";
        } else if (permission !== "granted") {
          notice =
            "Reminder saved, but notifications are blocked in browser settings.";
        }
      } catch {
        setFormError("Could not request notification permission.");
        return;
      }
    }

    const added = onAddHabit(name, {
      activeDays: newHabitDays,
      weeklyTarget,
      category: newCategory,
      reminderTime: newReminderTime || undefined,
    });
    if (!added) {
      setFormError("Check the habit options and try again.");
      return;
    }

    setNewHabitName("");
    setNewHabitDays(WEEKDAYS.map(({ day }) => day));
    setNewWeeklyTarget("");
    setNewCategory("");
    setNewReminderTime("");
    setFormError("");
    setFormNotice(notice);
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
          {["Daily", "Monthly", "Trends", "Print Preview", "Archived"].map((range) => (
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

        {activeRange !== "Print Preview" && activeRange !== "Archived" && (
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
                {visibleHabits.length}
              </strong>
            </div>
          </div>
        )}

        {categories.length > 0 && activeRange !== "Archived" && (
          <label className="print-hidden mb-2 mt-3 flex items-center gap-2 text-caption text-habit-dim">
            CATEGORY
            <select
              className="min-h-9 border border-habit-check-border bg-[#091018] px-2 text-caption text-[#d7e3ed]"
              aria-label="Filter habits by category"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
        )}

        {formNotice && (
          <p
            className="print-hidden mb-2 mt-3 text-caption text-habit-muted"
            role="status"
          >
            {formNotice}
          </p>
        )}

        {activeRange === "Archived" ? (
          <ArchivedHabitList
            habits={archivedHabits}
            onRestore={onRestoreHabit}
            onDelete={onDeleteHabit}
          />
        ) : activeRange === "Print Preview" ? (
          <HabitPrintView habits={visibleHabits} />
        ) : activeRange === "Trends" ? (
          <HabitInsightsView habits={visibleHabits} />
        ) : activeRange === "Daily" ? (
          <TodayHabitList
            habits={visibleHabits}
            onToggleHabit={onToggleHabit}
          />
        ) : (
          <HabitList
            habits={visibleHabits}
            onUpdateHabit={onUpdateHabit}
            onUpdateOptions={onUpdateOptions}
            onArchiveHabit={onArchiveHabit}
            onDeleteHabit={onDeleteHabit}
            onToggleHabit={onToggleHabit}
          />
        )}

        {showAddForm && activeRange !== "Archived" && (
          <form
            className="print-hidden mt-2 space-y-3 border border-[#1d3546] bg-[#0c151e] p-2"
            onSubmit={handleSubmit}
          >
            <input
              autoFocus
              className="min-w-40 flex-1 rounded-xs border border-habit-check-border bg-[#091018] px-2.5 py-2 text-meta text-[#d7e3ed] outline-none"
              aria-label="Habit name"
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
                setFormError("");
              }}
            />
            <div className="grid gap-2 sm:grid-cols-3">
              <label className="flex flex-col gap-1 text-caption text-habit-dim">
                WEEKLY TARGET
                <input
                  className="min-h-10 border border-habit-check-border bg-[#091018] px-2 text-meta text-[#d7e3ed]"
                  type="number"
                  aria-label="Weekly target"
                  min={1}
                  max={newHabitDays.length || 1}
                  value={newWeeklyTarget}
                  onChange={(event) => {
                    setNewWeeklyTarget(event.target.value);
                    setFormError("");
                  }}
                  placeholder="Optional"
                />
              </label>
              <label className="flex flex-col gap-1 text-caption text-habit-dim">
                CATEGORY
                <input
                  className="min-h-10 border border-habit-check-border bg-[#091018] px-2 text-meta text-[#d7e3ed]"
                  type="text"
                  aria-label="Habit category"
                  maxLength={50}
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.target.value)}
                  placeholder="Optional"
                />
              </label>
              <label className="flex flex-col gap-1 text-caption text-habit-dim">
                REMINDER
                <input
                  className="min-h-10 border border-habit-check-border bg-[#091018] px-2 text-meta text-[#d7e3ed]"
                  type="time"
                  aria-label="Reminder time"
                  value={newReminderTime}
                  onChange={(event) => setNewReminderTime(event.target.value)}
                />
              </label>
            </div>
            {newReminderTime && (
              <p className="m-0 text-caption text-habit-dim">
                Notifications can only be delivered while this app is open.
              </p>
            )}
            {formError && (
              <p className="m-0 text-caption text-[#d98a84]" role="alert">
                {formError}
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
                  setNewWeeklyTarget("");
                  setNewCategory("");
                  setNewReminderTime("");
                  setFormError("");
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
