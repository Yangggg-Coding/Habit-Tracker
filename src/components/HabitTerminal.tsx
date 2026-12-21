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
    <section className="overflow-hidden border border-[#1b2c3d] bg-[rgba(9,15,23,0.76)] shadow-[0_18px_38px_rgba(0,0,0,0.18)]" aria-label="Habit dashboard">
      <div className="relative flex h-[23px] items-center border-b border-[#1a2a3a] bg-[rgba(13,22,32,0.86)]">
        <div className="flex pl-[12px]" aria-hidden="true">
          <i className="h-[7px] w-[7px] rounded-full bg-[#d25c53] shadow-[13px_0_#c9a24b,26px_0_#4c9b6d]" />
        </div>
        <span className="absolute left-[90px] text-[8px] tracking-[1.7px] text-[#52687a]">HABIT TRACKER</span>
      </div>

      <div className="px-[13px] pb-[10px] pt-[11px]">
        <div className="mb-[7px] flex h-[28px] items-start gap-[3px] overflow-x-auto border-b border-[#172638]" role="tablist" aria-label="Tracking range">
          {["Welcome", "Daily", "Monthly", "Trends", "Print"].map((range) => (
            <button
              key={range}
              className={`h-[21px] min-w-[59px] cursor-pointer rounded-t-[5px] border-0 text-[9px] ${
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

        <div className="grid h-[86px] grid-cols-2 items-start border-b border-[#172638] px-[4px] pb-[5px] pt-[3px] md:h-[62px] md:grid-cols-4">
          <div className="flex min-w-0 flex-col"><small className="mb-[8px] text-[7px] tracking-[1.6px] text-[#4f6577]">DAILY TIME</small><strong className="text-[14px] leading-none tracking-[0.5px] text-[#4eb8d9]">84%</strong></div>
          <div className="flex min-w-0 flex-col"><small className="mb-[8px] text-[7px] tracking-[1.6px] text-[#4f6577]">AVG WEEK</small><strong className="text-[14px] leading-none tracking-[0.5px] text-[#4eb8d9]">🔥 7</strong></div>
          <div className="flex min-w-0 flex-col"><small className="mb-[8px] text-[7px] tracking-[1.6px] text-[#4f6577]">GOALS THIS MONTH</small><strong className="text-[14px] leading-none tracking-[0.5px] text-[#4eb8d9]">291</strong></div>
          <div className="flex min-w-0 flex-col"><small className="mb-[8px] text-[7px] tracking-[1.6px] text-[#4f6577]">ACTIVE HABITS</small><strong className="text-[14px] leading-none tracking-[0.5px] text-[#4eb8d9]">{habits.length}</strong></div>
        </div>

        <HabitList habits={habits} onToggleHabit={onToggleHabit} />

        {showAddForm && (
          <form className="mt-[8px] flex gap-[6px] border border-[#1d3546] bg-[#0c151e] p-[6px]" onSubmit={handleSubmit}>
            <input
              autoFocus
              className="min-w-[160px] flex-1 rounded-[2px] border border-[#274d64] bg-[#091018] px-[8px] py-[6px] text-[9px] text-[#d7e3ed] outline-none"
              value={newHabitName}
              onChange={(event) => setNewHabitName(event.target.value)}
              placeholder="New habit name"
              maxLength={50}
            />
            <button type="submit" className="cursor-pointer border border-[#274d64] bg-[#173344] px-[10px] py-[5px] text-[8px] text-[#b8d5e1]">Add</button>
            <button type="button" className="cursor-pointer border border-[#274d64] bg-[#173344] px-[10px] py-[5px] text-[8px] text-[#b8d5e1]" onClick={() => onAddFormChange(false)}>Cancel</button>
          </form>
        )}
      </div>
    </section>
  );
}
