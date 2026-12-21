import { useState } from "react";
import type { Habit } from "../features/habits/types/habit";
import HabitList from "../features/habits/components/HabitList";

interface HabitTerminalProps {
  habits: Habit[];
  activeRange: string;
  showAddForm: boolean;
  onRangeChange: (range: string) => void;
  onAddFormChange: (visible: boolean) => void;
  onAddHabit: (name: string) => void;
  onToggleHabit: (id: string, date?: string) => void;
}

export default function HabitTerminal({
  habits,
  activeRange,
  showAddForm,
  onRangeChange,
  onAddFormChange,
  onAddHabit,
  onToggleHabit,
}: HabitTerminalProps) {
  const [newHabitName, setNewHabitName] = useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const name = newHabitName.trim();
    if (!name) return;
    onAddHabit(name);
    setNewHabitName("");
    onAddFormChange(false);
  }

  return (
    <section className="overflow-hidden border border-habit-border bg-habit-panel/76 shadow-terminal" aria-label="Habit dashboard">
      <div className="relative flex h-[23px] items-center border-b border-habit-grid bg-habit-panel-soft/86">
        <div className="flex pl-[12px]" aria-hidden="true">
          <i className="h-[7px] w-[7px] rounded-full bg-[#d25c53] shadow-[13px_0_#c9a24b,26px_0_#4c9b6d]" />
        </div>
        <span className="absolute left-[90px] text-caption tracking-[1.4px] text-[#52687a]">HABIT TRACKER</span>
      </div>

      <div className="px-[13px] pb-[10px] pt-[11px]">
        <div className="mb-[7px] flex h-[28px] items-start gap-[3px] overflow-x-auto border-b border-[#172638]" role="tablist" aria-label="Tracking range">
          {["Welcome", "Daily", "Monthly", "Trends", "Print"].map((range) => (
            <button
              key={range}
              className={`h-[26px] min-w-[68px] cursor-pointer rounded-t-[5px] border-0 text-meta ${
                activeRange === range
                  ? "bg-[#1a2633] text-[#cedaea]"
                  : "bg-transparent text-[#71879a]"
              }`}
              onClick={() => onRangeChange(range)}
              type="button"
            >
              {range}
            </button>
          ))}
        </div>

        <div className="grid h-[86px] grid-cols-2 items-start border-b border-habit-grid px-[4px] pb-[5px] pt-[3px] md:h-[62px] md:grid-cols-4">
          <div className="flex min-w-0 flex-col"><small className="mb-[7px] text-caption tracking-[1.2px] text-habit-dim">DAILY TIME</small><strong className="text-stat leading-none tracking-[0.5px] text-habit-cyan">84%</strong></div>
          <div className="flex min-w-0 flex-col"><small className="mb-[7px] text-caption tracking-[1.2px] text-habit-dim">AVG WEEK</small><strong className="text-stat leading-none tracking-[0.5px] text-habit-cyan">🔥 7</strong></div>
          <div className="flex min-w-0 flex-col"><small className="mb-[7px] text-caption tracking-[1.2px] text-habit-dim">GOALS THIS MONTH</small><strong className="text-stat leading-none tracking-[0.5px] text-habit-cyan">291</strong></div>
          <div className="flex min-w-0 flex-col"><small className="mb-[7px] text-caption tracking-[1.2px] text-habit-dim">ACTIVE HABITS</small><strong className="text-stat leading-none tracking-[0.5px] text-habit-cyan">{habits.length}</strong></div>
        </div>

        <HabitList habits={habits} onToggleHabit={onToggleHabit} />

        {showAddForm && (
          <form className="mt-[8px] flex gap-[6px] border border-[#1d3546] bg-[#0c151e] p-[6px]" onSubmit={handleSubmit}>
            <input
              autoFocus
              className="min-w-[160px] flex-1 rounded-[2px] border border-[#274d64] bg-[#091018] px-[10px] py-[8px] text-meta text-[#d7e3ed] outline-none"
              value={newHabitName}
              onChange={(event) => setNewHabitName(event.target.value)}
              placeholder="New habit name"
              maxLength={50}
            />
            <button type="submit" className="cursor-pointer border border-[#274d64] bg-[#173344] px-[12px] py-[7px] text-caption text-[#b8d5e1]">Add</button>
            <button type="button" className="cursor-pointer border border-[#274d64] bg-[#173344] px-[12px] py-[7px] text-caption text-[#b8d5e1]" onClick={() => onAddFormChange(false)}>Cancel</button>
          </form>
        )}
      </div>
    </section>
  );
}
