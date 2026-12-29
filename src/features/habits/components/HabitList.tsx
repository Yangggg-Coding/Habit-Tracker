import { useState } from "react";
import { CalendarDays } from "lucide-react";
import type { Habit } from "../types/habit";
import WeekdaySelector from "./WeekdaySelector";
import {
  getHabitScheduleForDate,
  getHabitScheduleLabel,
  isHabitScheduledOnDateKey,
} from "../utils/schedule";

interface HabitListProps {
  habits: Habit[];
  onUpdateHabit: (id: string, name: string) => void;
  onUpdateSchedule: (id: string, activeDays: number[]) => void;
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
  onUpdateHabit,
  onUpdateSchedule,
  onDeleteHabit,
  onToggleHabit,
}: HabitListProps) {
  const [habitToRemove, setHabitToRemove] = useState<Habit | null>(null);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [habitToSchedule, setHabitToSchedule] = useState<Habit | null>(null);
  const [scheduleDays, setScheduleDays] = useState<number[]>([]);
  const [editedName, setEditedName] = useState("");
  const [viewedMonth, setViewedMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const year = viewedMonth.getFullYear();
  const month = viewedMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dates = Array.from(
    { length: daysInMonth },
    (_, index) => new Date(year, month, index + 1),
  );
  const dateColumns = `repeat(${daysInMonth}, minmax(0, 1fr))`;
  const viewedMonthValue = `${year}-${String(month + 1).padStart(2, "0")}`;
  const todayKey = dateKey(new Date());

  function saveEdit(id: string) {
    const name = editedName.trim();
    if (!name) return;

    onUpdateHabit(id, name);
    setEditingHabitId(null);
    setEditedName("");
  }

  function editSchedule(habit: Habit) {
    setHabitToSchedule(habit);
    setScheduleDays(getHabitScheduleForDate(habit, todayKey));
  }

  function saveSchedule() {
    if (!habitToSchedule || scheduleDays.length === 0) return;

    onUpdateSchedule(habitToSchedule.id, scheduleDays);
    setHabitToSchedule(null);
  }

  return (
    <div className="pt-1.75">
      <div className="print-hidden mb-1.5 flex items-center justify-end gap-2">
        <button
          className="grid size-10 cursor-pointer place-items-center border border-habit-check-border bg-[#173344] text-caption text-[#b8d5e1] focus-visible:outline-2 focus-visible:outline-habit-cyan"
          type="button"
          aria-label="Previous month"
          onClick={() =>
            setViewedMonth(
              (current) =>
                new Date(current.getFullYear(), current.getMonth() - 1, 1),
            )
          }
        >
          &lt;
        </button>
        <input
          className="min-h-10 border border-habit-check-border bg-[#091018] px-2 py-1 text-caption text-[#d7e3ed] outline-none focus-visible:outline-2 focus-visible:outline-habit-cyan"
          type="month"
          aria-label="Choose month to view"
          value={viewedMonthValue}
          onChange={(event) => {
            const [selectedYear, selectedMonth] = event.target.value
              .split("-")
              .map(Number);
            if (selectedYear && selectedMonth) {
              setViewedMonth(new Date(selectedYear, selectedMonth - 1, 1));
            }
          }}
        />
        <button
          className="grid size-10 cursor-pointer place-items-center border border-habit-check-border bg-[#173344] text-caption text-[#b8d5e1] focus-visible:outline-2 focus-visible:outline-habit-cyan"
          type="button"
          aria-label="Next month"
          onClick={() =>
            setViewedMonth(
              (current) =>
                new Date(current.getFullYear(), current.getMonth() + 1, 1),
            )
          }
        >
          &gt;
        </button>
      </div>
      <div className="hidden overflow-x-auto lg:block">
        <div className="grid h-8.5 min-w-235 grid-cols-[170px_70px_minmax(700px,1fr)] items-center border-b border-habit-grid text-caption tracking-[1.1px] text-habit-dim">
          <div className="pl-1.75">HABIT</div>
          <div className="pl-1.75">SCHEDULE</div>
          <div className="grid grid-cols-1 items-center pr-1">
            <div
              className="grid items-center text-center"
              style={{ gridTemplateColumns: dateColumns }}
            >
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

        {habits.length === 0 && (
          <div className="grid min-h-16 min-w-235 place-items-center border-b border-[rgba(23,38,56,0.62)] px-3 text-center text-meta text-habit-muted">
            No habits yet. Add your first habit to start tracking.
          </div>
        )}

        {habits.map((habit) => (
          <div
            className="grid h-8.5 min-w-235 grid-cols-[170px_70px_minmax(700px,1fr)] items-center border-b border-[rgba(23,38,56,0.62)] text-[#bcc8d5]"
            key={habit.id}
          >
            <div className="flex min-w-0 items-center pr-1">
              {editingHabitId === habit.id ? (
                <>
                  <input
                    autoFocus
                    className="min-w-0 flex-1 border border-habit-check-border bg-[#091018] px-1 py-1 text-caption text-[#d7e3ed] outline-none"
                    aria-label={`Edit ${habit.name}`}
                    value={editedName}
                    maxLength={50}
                    onChange={(event) => setEditedName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        saveEdit(habit.id);
                      } else if (event.key === "Escape") {
                        setEditingHabitId(null);
                        setEditedName("");
                      }
                    }}
                  />
                  <button
                    className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center border border-habit-check-border bg-[#173344] p-0 text-caption text-habit-cyan"
                    type="button"
                    title="Save habit name"
                    aria-label="Save habit name"
                    onClick={() => saveEdit(habit.id)}
                  >
                    ✓
                  </button>
                  <button
                    className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center border border-habit-check-border bg-[#173344] p-0 text-caption text-habit-muted"
                    type="button"
                    title="Cancel editing"
                    aria-label="Cancel editing"
                    onClick={() => {
                      setEditingHabitId(null);
                      setEditedName("");
                    }}
                  >
                    ×
                  </button>
                </>
              ) : (
                <>
                  <span className="min-w-0 flex-1 truncate px-1.75 text-cell text-[#c7d1dc]">
                    {habit.name}
                  </span>
                  <button
                    className="print-hidden grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-xs border border-habit-check-border bg-[#173344] p-0 text-caption text-habit-cyan"
                    type="button"
                    title={`${getHabitScheduleLabel(habit, todayKey)} schedule`}
                    aria-label={`Edit schedule for ${habit.name}`}
                    onClick={() => editSchedule(habit)}
                  >
                    <CalendarDays size={12} aria-hidden="true" />
                  </button>
                  <button
                    className="print-hidden grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-xs border border-habit-check-border bg-[#173344] p-0 text-caption text-habit-muted"
                    type="button"
                    title={`Edit ${habit.name}`}
                    aria-label={`Edit ${habit.name}`}
                    onClick={() => {
                      setEditingHabitId(habit.id);
                      setEditedName(habit.name);
                    }}
                  >
                    ✎
                  </button>
                  <button
                    className="print-hidden grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-xs border border-habit-check-border bg-[#173344] p-0 text-caption text-[#d98a84]"
                    type="button"
                    title={`Remove ${habit.name}`}
                    aria-label={`Remove ${habit.name}`}
                    onClick={() => setHabitToRemove(habit)}
                  >
                    ×
                  </button>
                </>
              )}
            </div>
            <span
              className="truncate pl-1.75 text-caption tracking-[0.5px] text-habit-dim"
              title={getHabitScheduleLabel(habit, todayKey)}
            >
              {getHabitScheduleLabel(habit, todayKey)}
            </span>
            <div
              className="grid h-full items-center pr-1"
              style={{ gridTemplateColumns: dateColumns }}
            >
              {dates.map((date) => {
                const key = dateKey(date);
                const isCompleted = habit.completedDates.includes(key);
                const isFutureDate = key > todayKey;
                const isScheduled = isHabitScheduledOnDateKey(habit, key);
                const isDisabled = isFutureDate || (!isScheduled && !isCompleted);

                return (
                  <button
                    type="button"
                    key={key}
                    disabled={isDisabled}
                    className={`grid h-3 w-3 place-items-center justify-self-center rounded-xs border p-0 text-[9px] leading-2.5 ${
                      isCompleted
                        ? "border-habit-cyan-bright bg-habit-cyan-fill text-habit-cyan-light shadow-check"
                        : "border-habit-check-border bg-habit-check text-[#061018]"
                    } ${
                      isFutureDate
                        ? "cursor-not-allowed opacity-35"
                        : !isScheduled && !isCompleted
                          ? "cursor-not-allowed opacity-25"
                          : "cursor-pointer"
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
      </div>

      <div className="grid gap-3 pt-2 lg:hidden">
        {habits.length === 0 && (
          <div className="grid min-h-16 place-items-center border-b border-[rgba(23,38,56,0.62)] px-3 text-center text-meta text-habit-muted">
            No habits yet. Add your first habit to start tracking.
          </div>
        )}

        {habits.map((habit) => (
          <section
            className="border border-habit-grid bg-habit-panel-soft/55 p-2.5"
            key={habit.id}
            aria-label={`${habit.name} monthly check-ins`}
          >
            <div className="mb-2 flex min-h-10 items-center gap-2">
              {editingHabitId === habit.id ? (
                <>
                  <input
                    autoFocus
                    className="min-w-0 flex-1 border border-habit-check-border bg-[#091018] px-2 py-2 text-meta text-[#d7e3ed] outline-none"
                    aria-label={`Edit ${habit.name}`}
                    value={editedName}
                    maxLength={50}
                    onChange={(event) => setEditedName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        saveEdit(habit.id);
                      } else if (event.key === "Escape") {
                        setEditingHabitId(null);
                        setEditedName("");
                      }
                    }}
                  />
                  <button
                    className="grid size-10 shrink-0 cursor-pointer place-items-center border border-habit-check-border bg-[#173344] text-habit-cyan"
                    type="button"
                    aria-label="Save habit name"
                    onClick={() => saveEdit(habit.id)}
                  >
                    ✓
                  </button>
                  <button
                    className="grid size-10 shrink-0 cursor-pointer place-items-center border border-habit-check-border bg-[#173344] text-habit-muted"
                    type="button"
                    aria-label="Cancel editing"
                    onClick={() => {
                      setEditingHabitId(null);
                      setEditedName("");
                    }}
                  >
                    ×
                  </button>
                </>
              ) : (
                <>
                  <h3 className="m-0 min-w-0 flex-1 truncate text-cell text-[#c7d1dc]">
                    {habit.name}
                  </h3>
                  <button
                    className="print-hidden grid size-10 shrink-0 cursor-pointer place-items-center border border-habit-check-border bg-[#173344] text-habit-cyan"
                    type="button"
                    aria-label={`Edit schedule for ${habit.name}`}
                    title={`${getHabitScheduleLabel(habit, todayKey)} schedule`}
                    onClick={() => editSchedule(habit)}
                  >
                    <CalendarDays size={16} aria-hidden="true" />
                  </button>
                  <button
                    className="print-hidden grid size-10 shrink-0 cursor-pointer place-items-center border border-habit-check-border bg-[#173344] text-habit-muted"
                    type="button"
                    aria-label={`Edit ${habit.name}`}
                    onClick={() => {
                      setEditingHabitId(habit.id);
                      setEditedName(habit.name);
                    }}
                  >
                    ✎
                  </button>
                  <button
                    className="print-hidden grid size-10 shrink-0 cursor-pointer place-items-center border border-habit-check-border bg-[#173344] text-[#d98a84]"
                    type="button"
                    aria-label={`Remove ${habit.name}`}
                    onClick={() => setHabitToRemove(habit)}
                  >
                    ×
                  </button>
                </>
              )}
            </div>

            <p className="mb-2 mt-0 text-caption text-habit-dim">
              {getHabitScheduleLabel(habit, todayKey)}
            </p>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-habit-dim">
              {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
                <span key={`${day}-${index}`} aria-hidden="true">
                  {day}
                </span>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {Array.from(
                { length: new Date(year, month, 1).getDay() },
                (_, index) => (
                  <span key={`empty-${index}`} aria-hidden="true" />
                ),
              )}
              {dates.map((date) => {
                const key = dateKey(date);
                const isCompleted = habit.completedDates.includes(key);
                const isFutureDate = key > todayKey;
                const isScheduled = isHabitScheduledOnDateKey(habit, key);
                const isDisabled = isFutureDate || (!isScheduled && !isCompleted);

                return (
                  <button
                    type="button"
                    key={key}
                    disabled={isDisabled}
                    className={`grid min-h-10 min-w-0 place-items-center rounded-xs border text-caption ${
                      isCompleted
                        ? "border-habit-cyan-bright bg-habit-cyan-fill text-habit-cyan-light"
                        : "border-habit-check-border bg-habit-check text-habit-ink"
                    } ${
                      isFutureDate
                        ? "opacity-35"
                        : !isScheduled && !isCompleted
                          ? "opacity-25"
                          : ""
                    } ${isDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                    aria-label={`${habit.name} ${date.toLocaleDateString()}`}
                    aria-pressed={isCompleted}
                    onClick={() => onToggleHabit(habit.id, key)}
                  >
                    {date.getDate()}
                    {isCompleted && <span className="sr-only"> completed</span>}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {habitToSchedule && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#061018]/75 px-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setHabitToSchedule(null);
            }
          }}
        >
          <div
            className="w-full max-w-sm border border-habit-border bg-habit-panel p-4 shadow-terminal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="habit-schedule-title"
          >
            <h2
              id="habit-schedule-title"
              className="m-0 text-cell text-[#d7e3ed]"
            >
              Schedule for {habitToSchedule.name}
            </h2>
            <p className="mt-2 text-meta text-habit-muted">
              This schedule applies starting today; earlier check-ins keep their
              daily history.
            </p>
            <div className="mt-4">
              <WeekdaySelector
                label="CHECK-IN DAYS"
                selectedDays={scheduleDays}
                onChange={setScheduleDays}
              />
            </div>
            {scheduleDays.length === 0 && (
              <p className="mb-0 mt-2 text-caption text-[#d98a84]" role="alert">
                Choose at least one check-in day.
              </p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="min-h-10 cursor-pointer border border-habit-check-border bg-[#173344] px-3 text-caption text-[#b8d5e1]"
                onClick={() => setHabitToSchedule(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="min-h-10 cursor-pointer border border-habit-check-border bg-[#173344] px-3 text-caption text-[#b8d5e1] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={scheduleDays.length === 0}
                onClick={saveSchedule}
              >
                Save schedule
              </button>
            </div>
          </div>
        </div>
      )}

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
