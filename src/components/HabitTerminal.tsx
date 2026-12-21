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
    <section className="terminal" aria-label="Habit dashboard">
      <div className="terminal-bar">
        <div className="window-dots" aria-hidden="true">
          <i /><i /><i />
        </div>
        <span className="window-title">HABIT TRACKER</span>
      </div>

      <div className="controls">
        <div className="range-tabs" role="tablist" aria-label="Tracking range">
          {["Welcome", "Daily", "Monthly", "Trends", "Print"].map((range) => (
            <button
              key={range}
              className={activeRange === range ? "active" : ""}
              onClick={() => onRangeChange(range)}
              type="button"
            >
              {range}
            </button>
          ))}
        </div>

        <div className="stats">
          <div><small>DAILY TIME</small><strong>84%</strong></div>
          <div><small>AVG WEEK</small><strong>🔥 7</strong></div>
          <div><small>GOALS THIS MONTH</small><strong>291</strong></div>
          <div><small>ACTIVE HABITS</small><strong>{habits.length}</strong></div>
        </div>

        <HabitList habits={habits} onToggleHabit={onToggleHabit} />

        {showAddForm && (
          <form className="add-form" onSubmit={handleSubmit}>
            <input
              autoFocus
              value={newHabitName}
              onChange={(event) => setNewHabitName(event.target.value)}
              placeholder="New habit name"
              maxLength={50}
            />
            <button type="submit">Add</button>
            <button type="button" onClick={() => onAddFormChange(false)}>Cancel</button>
          </form>
        )}
      </div>
    </section>
  );
}
