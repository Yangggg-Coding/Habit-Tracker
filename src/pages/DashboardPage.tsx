import { useState } from "react";
import { useHabits } from "../features/habits/hooks/useHabits";
import HabitHeader from "../components/HabitHeader";
import HabitTerminal from "../components/HabitTerminal";
import DashboardFooter from "../components/DashboardFooter";
import type { Habit } from "../features/habits/types/habit";

const SAMPLE_HABITS = [
  "Morning Meditation",
  "Exercise 30 min",
  "Read 30 min",
  "Drink 2L Water",
  "Journal",
  "Cold Shower",
];

export default function DashboardPage() {
  const { habits, addHabit, toggleHabitCompletion } = useHabits();
  const [activeRange, setActiveRange] = useState("Monthly");
  const [showAddForm, setShowAddForm] = useState(false);

  const displayHabits: Habit[] =
    habits.length > 0
      ? habits
      : SAMPLE_HABITS.map((name, index) => ({
          id: `sample-${index}`,
          name,
          createdAt: "",
          completedDates: [],
        }));

  return (
    <main className="min-h-screen overflow-x-hidden [background:linear-gradient(rgba(32,57,76,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(32,57,76,0.09)_1px,transparent_1px),radial-gradient(circle_at_48%_34%,#111b28_0,#0b111a_48%,#080d14_100%)] [background-size:60px_60px,60px_60px,auto] px-[10px] py-[18px] font-[Courier_New,Courier,monospace] text-[#c2d0df] md:px-[34px] md:py-[31px]">
      <div className="mx-auto w-full max-w-[1372px]">
        <HabitHeader />
        <HabitTerminal
          habits={displayHabits}
          activeRange={activeRange}
          showAddForm={showAddForm}
          onRangeChange={setActiveRange}
          onAddFormChange={setShowAddForm}
          onAddHabit={addHabit}
          onToggleHabit={toggleHabitCompletion}
        />
        <DashboardFooter
          onRangeChange={setActiveRange}
          onAddFormChange={setShowAddForm}
        />
      </div>
    </main>
  );
}